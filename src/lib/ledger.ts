import type { Prisma } from "@prisma/client";

export type LedgerEntryType = "DEBIT" | "CREDIT";

export interface LedgerEntryInput {
  description: string;
  accountName: string;
  type: LedgerEntryType;
  amount: number;
}

export async function createLedgerEntries(
  tx: Prisma.TransactionClient,
  payCycleId: string | null,
  userId: string,
  entries: LedgerEntryInput[]
) {
  if (entries.length === 0) return true;

  for (const entry of entries) {
    if (!Number.isInteger(entry.amount) || entry.amount < 0) {
      throw new Error(
        "Ledger amounts must be non-negative integers in kobo."
      );
    }
  }

  const totalDebits = entries
    .filter((entry) => entry.type === "DEBIT")
    .reduce((sum, entry) => sum + entry.amount, 0);

  const totalCredits = entries
    .filter((entry) => entry.type === "CREDIT")
    .reduce((sum, entry) => sum + entry.amount, 0);

  if (totalDebits !== totalCredits) {
    throw new Error(
      `Ledger out of balance: debits=${totalDebits}, credits=${totalCredits}`
    );
  }

  await tx.ledgerEntry.createMany({
    data: entries.map((entry) => ({
      payCycleId,
      userId,
      description: entry.description,
      accountName: entry.accountName,
      type: entry.type,
      amount: entry.amount,
    })),
  });

  return true;
}
