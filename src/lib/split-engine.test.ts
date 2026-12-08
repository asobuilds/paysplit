import { describe, it, expect } from "vitest";
import { calculateSplits } from "./split-engine";

describe("calculateSplits", () => {
  it("10% of 600,000 NGN (60,000,000 kobo) = 60,000 NGN (6,000,000 kobo)", () => {
    const result = calculateSplits(60000000, [
      {
        id: "rule-1",
        type: "PERCENTAGE",
        value: 1000,
        destinationName: "Savings",
        priority: 0,
      },
    ]);

    expect(result.splits[0].amount).toBe(6000000);
    expect(result.totalAllocated).toBe(6000000);
    expect(result.remaining).toBe(54000000);
  });

  it("Fixed 100,000 NGN + fixed 50,000 NGN + percentage 10% on 600,000 NGN = 210,000 total, remaining 390,000 NGN", () => {
    const result = calculateSplits(60000000, [
      { id: "r1", type: "FIXED", value: 10000000, destinationName: "Savings", priority: 0 },
      { id: "r2", type: "FIXED", value: 5000000, destinationName: "Family", priority: 1 },
      { id: "r3", type: "PERCENTAGE", value: 1000, destinationName: "Investment", priority: 2 },
    ]);

    expect(result.totalAllocated).toBe(21000000);
    expect(result.remaining).toBe(39000000);
    expect(result.splits[0].amount).toBe(10000000);
    expect(result.splits[1].amount).toBe(5000000);
    expect(result.splits[2].amount).toBe(6000000);
  });

  it("Rules exceeding salary: fixed 700,000 NGN on 600,000 NGN salary → capped at 600,000 NGN, error present on the split, remaining 0", () => {
    const result = calculateSplits(60000000, [
      { id: "r1", type: "FIXED", value: 70000000, destinationName: "BigSpend", priority: 0 },
    ]);

    expect(result.splits[0].amount).toBe(60000000);
    expect(result.splits[0].error).toBe("Insufficient funds for this priority level");
    expect(result.totalAllocated).toBe(60000000);
    expect(result.remaining).toBe(0);
  });

  it("Zero salary → all zero amounts, no errors", () => {
    const result = calculateSplits(0, [
      { id: "r1", type: "FIXED", value: 10000000, destinationName: "Savings", priority: 0 },
      { id: "r2", type: "PERCENTAGE", value: 1000, destinationName: "Investment", priority: 1 },
    ]);

    expect(result.splits[0].amount).toBe(0);
    expect(result.splits[1].amount).toBe(0);
    expect(result.splits[0].error).toBeUndefined();
    expect(result.splits[1].error).toBeUndefined();
    expect(result.totalAllocated).toBe(0);
    expect(result.remaining).toBe(0);
  });

  it("Priority ordering: a rule with priority 1 should be calculated before a rule with priority 2", () => {
    const result = calculateSplits(10000000, [
      { id: "r1", type: "FIXED", value: 5000000, destinationName: "Second", priority: 2 },
      { id: "r2", type: "FIXED", value: 4000000, destinationName: "First", priority: 1 },
    ]);

    expect(result.splits[0].ruleId).toBe("r2");
    expect(result.splits[0].destinationName).toBe("First");
    expect(result.splits[1].ruleId).toBe("r1");
    expect(result.splits[1].destinationName).toBe("Second");
  });

  it("Equal priority rules preserve input order", () => {
    const result = calculateSplits(10000000, [
      { id: "r1", type: "FIXED", value: 3000000, destinationName: "A", priority: 0 },
      { id: "r2", type: "FIXED", value: 3000000, destinationName: "B", priority: 0 },
    ]);

    expect(result.splits[0].destinationName).toBe("A");
    expect(result.splits[1].destinationName).toBe("B");
  });

  it("Zero amount rules allocate 0 and do not error", () => {
    const result = calculateSplits(60000000, [
      { id: "r1", type: "FIXED", value: 0, destinationName: "Zero", priority: 0 },
      { id: "r2", type: "PERCENTAGE", value: 0, destinationName: "ZeroPct", priority: 1 },
    ]);

    expect(result.splits[0].amount).toBe(0);
    expect(result.splits[1].amount).toBe(0);
    expect(result.splits[0].error).toBeUndefined();
    expect(result.splits[1].error).toBeUndefined();
  });

  it("Never returns negative amounts", () => {
    const result = calculateSplits(-500000, [
      { id: "r1", type: "FIXED", value: 10000000, destinationName: "Savings", priority: 0 },
    ]);

    expect(result.splits[0].amount).toBe(0);
    expect(result.remaining).toBe(0);
    expect(result.totalAllocated).toBe(0);
  });

  it("HYBRID rules treated as FIXED", () => {
    const result = calculateSplits(60000000, [
      { id: "r1", type: "HYBRID", value: 2500000, destinationName: "Hybrid", priority: 0 },
    ]);

    expect(result.splits[0].amount).toBe(2500000);
    expect(result.splits[0].error).toBeUndefined();
  });

  it("Priority Waterfall: a salary smaller than total rules funds the most critical rules first", () => {
    // Three Fixed rules of 50k kobo each; salary covers only 70k kobo.
    const result = calculateSplits(70000, [
      { id: "r1", type: "FIXED", value: 50000, destinationName: "Critical", priority: 1 },
      { id: "r2", type: "FIXED", value: 50000, destinationName: "Important", priority: 2 },
      { id: "r3", type: "FIXED", value: 50000, destinationName: "Nice-to-have", priority: 3 },
    ]);

    // Processed strictly by priority order.
    expect(result.splits.map((s) => s.ruleId)).toEqual(["r1", "r2", "r3"]);

    // Rule 1 is fully funded.
    expect(result.splits[0].amount).toBe(50000);
    expect(result.splits[0].error).toBeUndefined();

    // Rule 2 is capped to the 20k kobo that remains.
    expect(result.splits[1].amount).toBe(20000);
    expect(result.splits[1].error).toBe("Insufficient funds for this priority level");

    // Rule 3 is starved to zero and flagged (no throw).
    expect(result.splits[2].amount).toBe(0);
    expect(result.splits[2].error).toBe("Insufficient funds for this priority level");

    expect(result.totalAllocated).toBe(70000);
    expect(result.remaining).toBe(0);
  });
});
