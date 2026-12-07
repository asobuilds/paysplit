import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateSplits } from "@/lib/split-engine";
import { initiateTransfer } from "@/lib/paystack";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { grossAmountKobo } = body;

    if (typeof grossAmountKobo !== "number" || grossAmountKobo < 0) {
      return NextResponse.json(
        { error: "grossAmountKobo must be a non-negative number" },
        { status: 400 }
      );
    }

    const userId = "user_123";

    const rules = await prisma.rule.findMany({
      where: { userId, active: true },
      orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
    });

    const ruleInputs = rules.map((rule) => ({
      id: rule.id,
      type: rule.type as "PERCENTAGE" | "FIXED" | "HYBRID",
      value: rule.value,
      destinationName: rule.destinationName,
      priority: rule.priority,
    }));

    const calculation = calculateSplits(grossAmountKobo, ruleInputs);

    const payCycle = await prisma.payCycle.create({
      data: {
        userId,
        grossAmount: grossAmountKobo,
        status: "PROCESSING",
      },
    });

    const splitResults = await Promise.all(
      calculation.splits.map(async (split) => {
        const recipientCode = `RCP_mock_${split.ruleId}`;
        const paystackResponse = await initiateTransfer(
          split.amount,
          recipientCode,
          `PaySplit transfer for ${split.destinationName}`
        );

        return {
          ruleId: split.ruleId,
          payCycleId: payCycle.id,
          amount: split.amount,
          status: paystackResponse.status ? "COMPLETED" : "FAILED",
          paystackReference: paystackResponse.data?.reference ?? null,
        };
      })
    );

    const allCompleted = splitResults.every((s) => s.status === "COMPLETED");
    const allFailed = splitResults.every((s) => s.status === "FAILED");

    const finalPayCycleStatus = allFailed ? "FAILED" : "COMPLETED";

    const result = await prisma.$transaction(async (tx) => {
      await tx.splitRecord.createMany({
        data: splitResults,
      });

      return await tx.payCycle.update({
        where: { id: payCycle.id },
        data: { status: finalPayCycleStatus },
        include: { splits: true },
      });
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
