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

    if (amount > remaining) {
      splits.push({
        ruleId: rule.id,
        amount: remaining,
        destinationName: rule.destinationName,
        error: remaining > 0 ? "Insufficient funds for full allocation" : undefined,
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
