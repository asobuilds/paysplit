export type RuleType = "PERCENTAGE" | "FIXED" | "HYBRID";

export interface RuleInput {
  id: string;
  type: RuleType;
  value: number;
  destinationName: string;
  priority: number;
}

export interface SplitResult {
  ruleId: string;
  amount: number;
  destinationName: string;
  error?: string;
}

export interface CalculateSplitsResult {
  totalAllocated: number;
  remaining: number;
  splits: SplitResult[];
}

export function calculateSplits(
  grossSalaryKobo: number,
  rules: RuleInput[]
): CalculateSplitsResult {
  const salary = Math.max(0, Math.floor(grossSalaryKobo));
  let remaining = salary;

  // True when the salary actually carried funds. This distinguishes a payroll
  // that was exhausted mid-waterfall (subsequent rules get an "insufficient
  // funds" error) from a zero/empty salary (rules simply allocate 0, no error).
  const hadFunds = remaining > 0;

  const sortedRules = [...rules].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return 0;
  });

  const splits: SplitResult[] = [];

  for (const rule of sortedRules) {
    let amount = 0;

    if (rule.type === "PERCENTAGE") {
      amount = Math.round((salary * rule.value) / 10000);
    } else {
      amount = rule.value;
    }

    amount = Math.max(0, amount);

    // Priority waterfall: fund the most critical rule first. If the rule wants
    // more than is left, fund what remains and flag it (no throw). Once the
    // payroll is drained, every later rule is left at 0 with the same error.
    if (amount > remaining) {
      splits.push({
        ruleId: rule.id,
        amount: remaining,
        destinationName: rule.destinationName,
        error: hadFunds
          ? "Insufficient funds for this priority level"
          : undefined,
      });
      remaining = 0;
      continue;
    }

    splits.push({
      ruleId: rule.id,
      amount,
      destinationName: rule.destinationName,
    });

    remaining -= amount;
  }

  return {
    totalAllocated: salary - remaining,
    remaining,
    splits,
  };
}
