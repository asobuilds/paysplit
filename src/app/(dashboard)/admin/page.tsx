import Image from "next/image";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { AdminPayInButton } from "@/components/AdminPayInButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function formatNaira(kobo: number): string {
  return `₦${(kobo / 100).toLocaleString("en-NG")}`;
}

export default async function AdminPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const currentUser = await prisma.user
    .findUnique({
      where: { id: session.userId },
      select: { role: true },
    })
    .catch(() => null);

  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [users, routedByUserRaw] = await Promise.all([
    prisma.user
      .findMany({
        orderBy: { createdAt: "desc" },
        select: { id: true, email: true, kycStatus: true },
      })
      .catch(() => []),
    prisma.payCycle
      .groupBy({
        by: ["userId"],
        where: { status: "COMPLETED" },
        _sum: { grossAmount: true },
      })
      .catch(() => []),
  ]);

  const routedByUser = new Map(
    routedByUserRaw.map((entry) => [entry.userId, entry._sum.grossAmount ?? 0])
  );

  return (
    <div className="relative w-full min-h-[calc(100vh-80px)] p-4 md:p-8 bg-[#09090b]">
      <Image
        src="/naira-notes.jpg"
        fill
        className="object-cover object-center z-0 opacity-100"
        alt="Background"
        priority
      />
      <div className="absolute inset-0 bg-black/10 z-0" />
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="mb-8 rounded-3xl border border-white/10 bg-[#121212]/90 p-6 shadow-2xl backdrop-blur-md md:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-[#33A7F5]">
                <ShieldCheck className="h-4 w-4" />
                Admin
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
                Admin Dashboard
              </h1>
              <p className="mt-2 max-w-lg text-sm text-white">
                Monitor every user&apos;s KYC state and routed volume, and fire
                a sandbox pay-in to exercise the split engine.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-gray-300 sm:self-auto">
              {users.length} {users.length === 1 ? "user" : "users"}
            </span>
          </div>
        </div>

        <GlassCard className="overflow-hidden bg-[#121212]/95 border border-white/10 shadow-2xl backdrop-blur-sm">
          <div className="w-full overflow-x-auto pb-4">
            <table className="w-full min-w-[800px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4 font-medium">User Email</th>
                  <th className="px-5 py-4 font-medium">KYC Status</th>
                  <th className="px-5 py-4 font-medium">Total Routed</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-gray-500"
                    >
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    const verified = user.kycStatus === "VERIFIED";
                    const routed = routedByUser.get(user.id) ?? 0;

                    return (
                      <tr
                        key={user.id}
                        className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-4 font-medium text-white">
                          {user.email}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                              verified
                                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                                : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                            )}
                          >
                            {user.kycStatus}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-300">
                          {formatNaira(routed)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <AdminPayInButton userId={user.id} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
