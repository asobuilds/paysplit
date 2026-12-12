import { redirect } from "next/navigation";

import { KycForm } from "@/components/KycForm";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function KycPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user
    .findUnique({
      where: { id: session.userId },
      select: { kycStatus: true, collectionAccountNumber: true },
    })
    .catch(() => null);

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex w-full min-h-screen flex-col items-center bg-[#09090b] px-4 py-16 md:px-8">
      <div className="w-full max-w-3xl">
        <div className="mb-8 text-center">
          <h1 className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-4xl">
            KYC Verification
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-gray-400">
            Verify your BVN through Bytid to activate payouts and get your
            dedicated collection account.
          </p>
        </div>
        <KycForm
          initialStatus={user.kycStatus ?? "UNVERIFIED"}
          collectionAccountNumber={user.collectionAccountNumber ?? ""}
        />
      </div>
    </div>
  );
}
