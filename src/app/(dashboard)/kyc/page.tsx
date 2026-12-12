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
    <div className="flex min-h-screen w-full items-center justify-center bg-[#09090b] px-4 py-16">
      <KycForm
        initialStatus={user.kycStatus ?? "UNVERIFIED"}
        collectionAccountNumber={user.collectionAccountNumber ?? ""}
      />
    </div>
  );
}
