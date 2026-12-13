import Image from "next/image";
import { redirect } from "next/navigation";
import { Building2, CreditCard, Users } from "lucide-react";

import { AddBeneficiaryModal } from "@/components/AddBeneficiaryModal";
import { DeleteBeneficiaryButton } from "@/components/DeleteBeneficiaryButton";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BeneficiariesPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { userId } = session;

  // Beneficiaries are the destinations of rules: one entry per unique
  // (name, bank, account) combination.
  const rules = await prisma.rule
    .findMany({
      where: { userId },
      orderBy: [{ createdAt: "asc" }],
    })
    .catch(() => []);

  const seen = new Set<string>();
  const beneficiaries = rules.filter((rule) => {
    const key = `${rule.destinationName}|${rule.destinationBank}|${rule.destinationAccount}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <div className="relative w-full min-h-[calc(100vh-80px)] p-4 md:p-8 bg-[#09090b]">
      <Image
        src="/images/lagos-market.jpg"
        fill
        className="object-cover object-center z-0 opacity-100"
        alt="Background"
        priority
      />
      <div className="absolute inset-0 bg-black/10 z-0" />
      <div className="relative z-10 max-w-7xl mx-auto">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-emerald-300">
            <Users className="h-4 w-4" />
            Directory
          </p>
          <h1 className="mt-2 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-4xl">
            Beneficiaries
          </h1>
          <p className="mt-2 max-w-lg bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-lg font-semibold text-transparent md:text-xl">
            The people and accounts your rules pay out to.
          </p>
        </div>
        <AddBeneficiaryModal />
      </div>

      {beneficiaries.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#121212]/95 backdrop-blur-sm p-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
            <Users className="h-7 w-7" />
          </span>
          <h2 className="text-xl font-semibold text-white">
            No beneficiaries added yet
          </h2>
          <p className="max-w-sm text-sm text-gray-400">
            Add a recipient to start routing funds.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-y-64 gap-x-6 md:grid-cols-2">
          {beneficiaries.map((beneficiary) => (
            <li
              key={beneficiary.id}
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#121212]/95 backdrop-blur-sm p-5 transition-colors hover:border-emerald-500/30"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                <Users className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold text-white">
                  {beneficiary.destinationName}
                </h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />
                    {beneficiary.destinationBank}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <CreditCard className="h-3.5 w-3.5" />
                    {beneficiary.destinationAccount}
                  </span>
                </p>
              </div>
              <DeleteBeneficiaryButton
                id={beneficiary.id}
                name={beneficiary.destinationName}
              />
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  );
}
