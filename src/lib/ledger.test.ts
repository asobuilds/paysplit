import { beforeEach, describe, expect, it, vi } from "vitest";

import { createLedgerEntries, type LedgerEntryInput } from "./ledger";

const createMany = vi.fn();

const tx = {
  ledgerEntry: { createMany },
} as unknown as Parameters<typeof createLedgerEntries>[0];

const balancedEntries: LedgerEntryInput[] = [
  {
    description: "Salary inflow",
    accountName: "SYSTEM_CLEARING",
    type: "DEBIT",
    amount: 100000,
  },
  {
    description: "Salary inflow",
    accountName: "SALARY_ACCOUNT",
    type: "CREDIT",
    amount: 100000,
  },
];

describe("createLedgerEntries", () => {
  beforeEach(() => {
    createMany.mockReset();
    createMany.mockResolvedValue({ count: 2 });
  });

  it("creates entries and returns true when debits equal credits", async () => {
    const result = await createLedgerEntries(
      tx,
      "pay_cycle_1",
      "user_1",
      balancedEntries
    );

    expect(result).toBe(true);
    expect(createMany).toHaveBeenCalledWith({
      data: balancedEntries.map((entry) => ({
        payCycleId: "pay_cycle_1",
        userId: "user_1",
        description: entry.description,
        accountName: entry.accountName,
        type: entry.type,
        amount: entry.amount,
      })),
    });
  });

  it("throws when debits and credits do not match", async () => {
    await expect(
      createLedgerEntries(tx, "pay_cycle_1", "user_1", [
        {
          description: "Transfer",
          accountName: "SALARY_ACCOUNT",
          type: "DEBIT",
          amount: 100,
        },
        {
          description: "Transfer",
          accountName: "BENEFICIARY_1",
          type: "CREDIT",
          amount: 90,
        },
      ])
    ).rejects.toThrow("Ledger out of balance");

    expect(createMany).not.toHaveBeenCalled();
  });

  it("throws when an amount is negative or not an integer", async () => {
    await expect(
      createLedgerEntries(tx, "pay_cycle_1", "user_1", [
        {
          description: "Negative",
          accountName: "SALARY_ACCOUNT",
          type: "DEBIT",
          amount: -1,
        },
        {
          description: "Negative",
          accountName: "BENEFICIARY_1",
          type: "CREDIT",
          amount: -1,
        },
      ])
    ).rejects.toThrow("non-negative integers");

    await expect(
      createLedgerEntries(tx, "pay_cycle_1", "user_1", [
        {
          description: "Fraction",
          accountName: "SALARY_ACCOUNT",
          type: "DEBIT",
          amount: 10.5,
        },
        {
          description: "Fraction",
          accountName: "BENEFICIARY_1",
          type: "CREDIT",
          amount: 10.5,
        },
      ])
    ).rejects.toThrow("non-negative integers");

    expect(createMany).not.toHaveBeenCalled();
  });
});
