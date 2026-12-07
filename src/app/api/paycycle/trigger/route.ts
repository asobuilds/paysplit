import { NextRequest, NextResponse } from "next/server";
import { prisma, withRetry } from "@/lib/prisma";
import { calculateSplits } from "@/lib/split-engine";
import { initiateTransfer } from "@/lib/paystack";

const MOCK_USER_ID = "user_123";

export async function POST(req: NextRequest) {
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
    const payCycleResult = await withRetry(() =>
      (async () => {
        const rules = await prisma.rule.findMany({
          where: { userId: MOCK_USER_ID, active: true },
          orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
        });

        if (rules.length === 0) {
          return NextResponse.json(
            { error: "No active rules found" },
            { status: 400 }
          );
        }

        const ruleInputs = rules.map((rule) => ({
          id: rule.id,
          type: rule.type as "PERCENTAGE" | "FIXED" | "HYBRID",
          value: rule.value,
          destinationName: rule.destinationName,
          priority: rule.priority,
        }));

        const calculation = calculateSplits(grossAmountKobo as number, ruleInputs);

        // Skip zero-amount splits so we never send a 0 kobo transfer to Paystack.
        const payableSplits = calculation.splits.filter(
          (split) => split.amount > 0
        );

        const payCycle = await prisma.payCycle.create({
          data: {
            userId: MOCK_USER_ID,
            grossAmount: grossAmountKobo as number,
            status: "PROCESSING",
          },
        });

        const splitResults = await Promise.all(
          payableSplits.map(async (split) => {
            const recipientCode = `RCP_mock_${split.ruleId}`;
            const paystackResponse = await initiateTransfer(
              split.amount,
              recipientCode,
              `PaySplit transfer for ${split.destinationName}`
            );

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

          return await tx.payCycle.update({
            where: { id: payCycle.id },
            data: { status: finalPayCycleStatus },
            include: { splits: true },
          });
        });

        return result;
      })()
    );
    return NextResponse.json(payCycleResult, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}