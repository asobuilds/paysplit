import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateSplits } from "@/lib/split-engine";
import { initiateHePaidTransfer } from "@/lib/hepaid";
import { sendPayCycleReceipt } from "@/lib/email";
import { getSession } from "@/lib/auth";
import {
  createLedgerEntries,
  type LedgerEntryInput,
} from "@/lib/ledger";

export async function POST(req: NextRequest) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;

  const kycUser = await prisma.user
    .findUnique({
      where: { id: userId },
      select: { kycStatus: true },
    })
    .catch(() => null);

  if (!kycUser || kycUser.kycStatus !== "VERIFIED") {
    return NextResponse.json(
      { error: "KYC verification required" },
      { status: 403 }
    );
  }

  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const grossAmountKobo = (body as { grossAmountKobo?: unknown } | null)
    ?.grossAmountKobo;

  if (!Number.isInteger(grossAmountKobo) || (grossAmountKobo as number) <= 0) {
    return NextResponse.json(
      { error: "grossAmountKobo must be a positive integer (kobo)" },
      { status: 400 }
    );
  }

  // Optional idempotency key: when present, the same key never executes twice.
  const rawIdempotencyKey = (body as { idempotencyKey?: unknown } | null)
    ?.idempotencyKey;
  const idempotencyKey =
    typeof rawIdempotencyKey === "string" && rawIdempotencyKey.trim().length > 0
      ? rawIdempotencyKey.trim()
      : undefined;

  try {
    // Idempotency guard: if this key was already processed, return the existing
    // cycle instead of running the transfers again (prevents double payments).
    if (idempotencyKey) {
      const existing = await prisma.payCycle.findUnique({
        where: { idempotencyKey },
        include: { splits: true },
      });

      if (existing) {
        if (existing.userId !== userId) {
          return NextResponse.json(
            { error: "Idempotency key already in use" },
            { status: 409 }
          );
        }
        return NextResponse.json(existing, { status: 200 });
      }
    }

    const rules = await prisma.rule.findMany({
      where: { userId, active: true },
      orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
      include: { pod: true },
    });

    // SafeLock: skip any rule whose linked Pod is locked (lockedUntil in the
    // future) so its balance is protected from this pay cycle.
    const unlockedRules = rules.filter((rule) => {
      const lockedUntil = rule.pod?.lockedUntil;
      return !(lockedUntil && lockedUntil.getTime() > new Date().getTime());
    });

    if (unlockedRules.length === 0) {
      return NextResponse.json(
        { error: "No active rules found" },
        { status: 400 }
      );
    }

    // Map each rule to its Pod (an internal destination) when present.
    const podByRuleId: Record<string, string> = {};
    for (const rule of unlockedRules) {
      if (rule.podId) podByRuleId[rule.id] = rule.podId;
    }

    const ruleInputs = unlockedRules.map((rule) => ({
      id: rule.id,
      type: rule.type as "PERCENTAGE" | "FIXED" | "HYBRID",
      value: rule.value,
      destinationName: rule.destinationName,
      priority: rule.priority,
    }));

    const calculation = calculateSplits(
      grossAmountKobo as number,
      ruleInputs
    );

    const payCycle = await prisma.payCycle.create({
      data: {
        userId,
        grossAmount: grossAmountKobo as number,
        status: "PROCESSING",
        idempotencyKey: idempotencyKey ?? null,
      },
    });

    const ruleById = new Map(unlockedRules.map((rule) => [rule.id, rule]));
    const podIncrements = new Map<string, number>();

    type SplitRecordResult = {
      ruleId: string;
      payCycleId: string;
      amount: number;
      status: "COMPLETED" | "FAILED";
      paystackReference: string | null;
      error: string | null;
    };

    const splitResults: SplitRecordResult[] = await Promise.all(
      calculation.splits.map(async (split): Promise<SplitRecordResult> => {
        const baseRecord = {
          ruleId: split.ruleId,
          payCycleId: payCycle.id,
          amount: split.amount,
          error: split.error ?? null,
        };

        // No funds reached this rule. Persist it so the shortfall is visible
        // in history instead of silently disappearing.
        if (split.amount <= 0) {
          return {
            ...baseRecord,
            status: "FAILED",
            paystackReference: null,
          };
        }

        const podId = podByRuleId[split.ruleId];

        // Pod destination: internal routing. No external transfer is made;
        // the Pod balance is bumped atomically in the transaction below.
        if (podId) {
          podIncrements.set(
            podId,
            (podIncrements.get(podId) ?? 0) + split.amount
          );

          return {
            ...baseRecord,
            status: "COMPLETED",
            paystackReference: null,
          };
        }

        // External destination: HePaid transfer to the rule's bank account.
        const rule = ruleById.get(split.ruleId);
        const accountNumber = rule?.destinationAccount ?? "0000000000";
        const bankCode = rule?.destinationBank ?? "000";

        console.log("[PayCycle] Initiating HePaid transfer:", {
          ruleId: split.ruleId,
          amount: split.amount,
          accountNumber,
          bankCode,
        });
        console.log("HePaid Transfer initiated for amount:", split.amount);
        const hepaidResponse = await initiateHePaidTransfer(
          split.amount,
          accountNumber,
          bankCode,
          {
            bankName: rule?.destinationBank,
            narration: `PaySplit transfer for ${split.destinationName}`,
          }
        );

        console.log("[PayCycle] HePaid response:", {
          ruleId: split.ruleId,
          status: hepaidResponse.status,
          message: hepaidResponse.message,
          reference: hepaidResponse.data?.reference,
        });

        const status: "COMPLETED" | "FAILED" = hepaidResponse.status
          ? "COMPLETED"
          : "FAILED";

        return {
          ...baseRecord,
          status,
          paystackReference: hepaidResponse.data?.reference ?? null,
        };
      })
    );

    const hasFailedTransfer = splitResults.some(
      (split) => split.amount > 0 && split.status === "FAILED"
    );

    const finalPayCycleStatus = hasFailedTransfer ? "FAILED" : "COMPLETED";

    const ledgerEntries: LedgerEntryInput[] = [
      {
        description: "Incoming salary",
        accountName: "SYSTEM_CLEARING",
        type: "DEBIT",
        amount: grossAmountKobo as number,
      },
      {
        description: "Incoming salary",
        accountName: "SALARY_ACCOUNT",
        type: "CREDIT",
        amount: grossAmountKobo as number,
      },
    ];

    for (const split of splitResults) {
      if (split.status !== "COMPLETED") continue;

      const destinationName =
        ruleById.get(split.ruleId)?.destinationName ?? "UNKNOWN_DESTINATION";

      ledgerEntries.push(
        {
          description: `Split to ${destinationName}`,
          accountName: "SALARY_ACCOUNT",
          type: "DEBIT",
          amount: split.amount,
        },
        {
          description: `Split to ${destinationName}`,
          accountName: destinationName,
          type: "CREDIT",
          amount: split.amount,
        }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      if (splitResults.length > 0) {
        await tx.splitRecord.createMany({
          data: splitResults,
        });
      }

      // SafeLock-safe: move funds into each Pod's envelope atomically.
      for (const [podId, amount] of podIncrements) {
        await tx.pod.update({
          where: { id: podId },
          data: { balance: { increment: amount } },
        });
      }

      await createLedgerEntries(tx, payCycle.id, userId, ledgerEntries);

      return await tx.payCycle.update({
        where: { id: payCycle.id },
        data: { status: finalPayCycleStatus },
        include: { splits: true },
      });
    });

    // Send the receipt after the pay cycle is persisted. Email failures must
    // never fail the pay cycle, so sendPayCycleReceipt resolves to a boolean
    // instead of throwing.
    const user = await prisma.user
      .findUnique({ where: { id: userId }, select: { email: true } })
      .catch(() => null);

    if (user?.email) {
      const receiptSent = await sendPayCycleReceipt(
        user.email,
        grossAmountKobo as number,
        splitResults.map((split) => ({
          destinationName:
            ruleById.get(split.ruleId)?.destinationName ?? "Destination",
          amount: split.amount,
          status: split.status,
        }))
      );

      if (receiptSent) {
        console.log("Email receipt sent to:", user.email);
      }
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    // A concurrent request may have inserted the same idempotency key between
    // our check and the create (unique constraint P2002). Return the existing
    // cycle rather than a 500.
    if (
      idempotencyKey &&
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await prisma.payCycle.findUnique({
        where: { idempotencyKey },
        include: { splits: true },
      });
      if (existing && existing.userId === userId) {
        return NextResponse.json(existing, { status: 200 });
      }
    }

    console.error("DATABASE ERROR:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}