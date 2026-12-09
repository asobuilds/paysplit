import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateSplits } from "@/lib/split-engine";
import { initiateTransfer } from "@/lib/paystack";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;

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

  try {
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

    // Skip zero-amount splits so we never send a 0 kobo transfer to Paystack.
    const payableSplits = calculation.splits.filter(
      (split) => split.amount > 0
    );

    const podIncrements = new Map<string, number>();
    for (const split of payableSplits) {
      const podId = podByRuleId[split.ruleId];
      if (podId) {
        podIncrements.set(podId, (podIncrements.get(podId) ?? 0) + split.amount);
      }
    }

    const payCycle = await prisma.payCycle.create({
      data: {
        userId,
        grossAmount: grossAmountKobo as number,
        status: "PROCESSING",
      },
    });

    type SplitRecordResult = {
      ruleId: string;
      payCycleId: string;
      amount: number;
      status: "COMPLETED" | "FAILED";
      paystackReference: string | null;
    };

    const splitResults: SplitRecordResult[] = await Promise.all(
      payableSplits.map(async (split): Promise<SplitRecordResult> => {
        const podId = podByRuleId[split.ruleId];

        // Pod destination: internal routing. No external transfer is made;
        // the Pod balance is bumped atomically in the transaction below.
        if (podId) {
          return {
            ruleId: split.ruleId,
            payCycleId: payCycle.id,
            amount: split.amount,
            status: "COMPLETED",
            paystackReference: null,
          };
        }

        // External destination: mock Paystack transfer.
        const recipientCode = `RCP_mock_${split.ruleId}`;
        console.log("[PayCycle] Initiating transfer:", {
          ruleId: split.ruleId,
          amount: split.amount,
          recipientCode,
          reason: `PaySplit transfer for ${split.destinationName}`,
        });
        const paystackResponse = await initiateTransfer(
          split.amount,
          recipientCode,
          `PaySplit transfer for ${split.destinationName}`
        );

        console.log("[PayCycle] Paystack response:", {
          ruleId: split.ruleId,
          status: paystackResponse.status,
          message: paystackResponse.message,
          reference: paystackResponse.data?.reference,
        });

        const status: "COMPLETED" | "FAILED" = paystackResponse.status
          ? "COMPLETED"
          : "FAILED";

        return {
          ruleId: split.ruleId,
          payCycleId: payCycle.id,
          amount: split.amount,
          status,
          paystackReference: paystackResponse.data?.reference ?? null,
        };
      })
    );

    // Aggregate the Pod balance increases for this pay cycle.
    for (const split of payableSplits) {
      const podId = podByRuleId[split.ruleId];
      if (podId) {
        podIncrements.set(podId, (podIncrements.get(podId) ?? 0) + split.amount);
      }
    }

    const allCompleted =
      splitResults.length > 0 &&
      splitResults.every((split) => split.status === "COMPLETED");

    const finalPayCycleStatus = allCompleted ? "COMPLETED" : "FAILED";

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

      return await tx.payCycle.update({
        where: { id: payCycle.id },
        data: { status: finalPayCycleStatus },
        include: { splits: true },
      });
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("[PayCycle] Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}