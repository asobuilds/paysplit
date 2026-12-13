import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { sendPayCycleReceipt } from "@/lib/email";
import { initiateHePaidTransfer } from "@/lib/hepaid";
import { prisma } from "@/lib/prisma";
import { calculateSplits } from "@/lib/split-engine";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  userId: z.string().min(1),
  grossAmountKobo: z.number().int().positive().optional(),
});

type SplitRecordResult = {
  ruleId: string;
  payCycleId: string;
  amount: number;
  status: "COMPLETED" | "FAILED";
  paystackReference: string | null;
};

export async function POST(request: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = await prisma.user
    .findUnique({
      where: { id: session.userId },
      select: { role: true },
    })
    .catch(() => null);

  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { userId } = parsed.data;
  const grossAmountKobo = parsed.data.grossAmountKobo ?? 1_000_000;

  try {
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const rules = await prisma.rule.findMany({
      where: { userId, active: true },
      orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
      include: { pod: true },
    });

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

    const calculation = calculateSplits(grossAmountKobo, ruleInputs);
    const payableSplits = calculation.splits.filter(
      (split) => split.amount > 0
    );

    if (payableSplits.length === 0) {
      return NextResponse.json(
        { error: "No payable splits for this user" },
        { status: 400 }
      );
    }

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
        grossAmount: grossAmountKobo,
        status: "PROCESSING",
      },
    });

    const ruleById = new Map(unlockedRules.map((rule) => [rule.id, rule]));

    const splitResults: SplitRecordResult[] = await Promise.all(
      payableSplits.map(async (split): Promise<SplitRecordResult> => {
        const podId = podByRuleId[split.ruleId];

        if (podId) {
          return {
            ruleId: split.ruleId,
            payCycleId: payCycle.id,
            amount: split.amount,
            status: "COMPLETED",
            paystackReference: null,
          };
        }

        const rule = ruleById.get(split.ruleId);
        console.log("HePaid Transfer initiated for amount:", split.amount);

        const hepaidResponse = await initiateHePaidTransfer(
          split.amount,
          rule?.destinationAccount ?? "0000000000",
          rule?.destinationBank ?? "000",
          {
            bankName: rule?.destinationBank,
            narration: `PaySplit admin test pay-in for ${split.destinationName}`,
          }
        );

        return {
          ruleId: split.ruleId,
          payCycleId: payCycle.id,
          amount: split.amount,
          status: hepaidResponse.status ? "COMPLETED" : "FAILED",
          paystackReference: hepaidResponse.data?.reference ?? null,
        };
      })
    );

    const allCompleted =
      splitResults.length > 0 &&
      splitResults.every((split) => split.status === "COMPLETED");
    const finalPayCycleStatus = allCompleted ? "COMPLETED" : "FAILED";

    const result = await prisma.$transaction(async (tx) => {
      if (splitResults.length > 0) {
        await tx.splitRecord.createMany({ data: splitResults });
      }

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

    if (targetUser.email) {
      const receiptSent = await sendPayCycleReceipt(
        targetUser.email,
        grossAmountKobo,
        splitResults.map((split) => ({
          destinationName:
            ruleById.get(split.ruleId)?.destinationName ?? "Destination",
          amount: split.amount,
          status: split.status,
        }))
      );

      if (receiptSent) {
        console.log("Email receipt sent to:", targetUser.email);
      }
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error(
      "Admin test pay-in failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
