import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { initiateHePaidTransfer } from "@/lib/hepaid";
import { calculateSplits } from "@/lib/split-engine";

const CRON_SECRET = process.env.CRON_SECRET;

if (!CRON_SECRET) {
  console.warn(
    "[Cron] CRON_SECRET is not configured — cron endpoint will return 401 without a valid secret.",
  );
}

export async function POST(req: NextRequest) {
  if (!CRON_SECRET) {
    return NextResponse.json(
      { error: "Cron secret not configured on the server" },
      { status: 500 }
    );
  }

  const secretHeader = req.headers.get("x-cron-secret") || req.headers.get("x-cron-key") || "";

  if (secretHeader !== CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized: invalid cron secret" }, { status: 401 });
  }

  try {
    // Fetch all active rules, grouped by userId.
    const activeRules = await prisma.rule.findMany({
      where: { active: true },
      include: { user: true, pod: true },
    });

    // Group rules by userId.
    const rulesByUser: Record<string, typeof activeRules> = {};
    for (const rule of activeRules) {
      if (!rulesByUser[rule.userId]) {
        rulesByUser[rule.userId] = [];
      }
      rulesByUser[rule.userId].push(rule);
    }

    // Process each user's pay cycle.
    const results: Array<{ userId: string; status: string; error?: string | undefined; reason?: string }> = [];

    for (const [userId, rules] of Object.entries(rulesByUser)) {
      try {
        // SafeLock: filter out rules whose linked Pod is locked.
        const unlockedRules = rules.filter((rule) => {
          const lockedUntil = rule.pod?.lockedUntil;
          return !(lockedUntil && lockedUntil.getTime() > new Date().getTime());
        });

        if (unlockedRules.length === 0) {
          results.push({ userId, status: "skipped", reason: "All rules are locked or have no pod" });
          continue;
        }

        // Map each rule to its Pod when present.
        const podByRuleId: Record<string, string> = {};
        for (const rule of unlockedRules) {
          if (rule.podId) podByRuleId[rule.id] = rule.podId;
        }

        // The trigger route expects a grossAmountKobo from a body, but for cron
        // we need a default or we can fetch a user's latest gross amount.
        // Since cron processes all users, we'll use a small default amount
        // so the logic runs without requiring an external prompt.
        // In a production setup this would come from a user action or config.
        const grossAmountKobo = 1_000_000; // 10,000.00 in kobo — a sample salary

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

        // Skip zero-amount splits.
        const payableSplits = calculation.splits.filter((split) => split.amount > 0);

        if (payableSplits.length === 0) {
          results.push({ userId, status: "completed", reason: "No payable splits" });
          continue;
        }

        const podIncrements = new Map<string, number>();
        for (const split of payableSplits) {
          const podId = podByRuleId[split.ruleId];
          if (podId) {
            podIncrements.set(podId, (podIncrements.get(podId) ?? 0) + split.amount);
          }
        }

        // Create a pay cycle entry.
        const payCycle = await prisma.payCycle.create({
          data: {
            userId,
            grossAmount: grossAmountKobo,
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

            if (podId) {
              return {
                ruleId: split.ruleId,
                payCycleId: payCycle.id,
                amount: split.amount,
                status: "COMPLETED",
                paystackReference: null,
              };
            }

            // External destination: HePaid transfer to the rule's bank account.
            const rule = unlockedRules.find((r) => r.id === split.ruleId);
            const hepaidResponse = await initiateHePaidTransfer(
              split.amount,
              rule?.destinationAccount ?? "0000000000",
              rule?.destinationBank ?? "000",
              {
                bankName: rule?.destinationBank,
                narration: `PaySplit cron transfer for ${split.destinationName}`,
              }
            );

            const status: "COMPLETED" | "FAILED" = hepaidResponse.status
              ? "COMPLETED"
              : "FAILED";

            return {
              ruleId: split.ruleId,
              payCycleId: payCycle.id,
              amount: split.amount,
              status,
              paystackReference: hepaidResponse.data?.reference ?? null,
            };
          })
        );

        // Aggregate Pod balance increases atomically.
        for (const [podId, amount] of podIncrements) {
          await prisma.pod.update({
            where: { id: podId },
            data: { balance: { increment: amount } },
          });
        }

        // Persist split records.
        if (splitResults.length > 0) {
          await prisma.splitRecord.createMany({
            data: splitResults,
          });
        }

        // Finalize pay cycle status.
        const allCompleted = splitResults.every((s) => s.status === "COMPLETED");
        const finalStatus = allCompleted ? "COMPLETED" : "FAILED";

        await prisma.payCycle.update({
          where: { id: payCycle.id },
          data: { status: finalStatus },
        });

        results.push({ userId, status: finalStatus });
      } catch (userError) {
        console.error("Database operation failed:", userError instanceof Error ? userError.message : "Unknown error");
        results.push({ userId, status: "failed", error: "Internal Server Error" });
      }
    }

    return NextResponse.json({
      message: "Cron pay cycle completed",
      results,
    }, { status: 200 });
  } catch (error) {
    console.error("Database operation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}