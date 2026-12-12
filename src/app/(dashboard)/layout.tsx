import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { DashboardShell } from "@/components/DashboardShell";
import { AIAssistant } from "@/components/AIAssistant";

export const metadata = {
  title: "PaySplit Dashboard",
  description: "Manage your salary splits and pay cycles.",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user
    .findUnique({
      where: { id: session.userId },
      select: { name: true, email: true, avatarUrl: true, role: true },
    })
    .catch(() => null);

  const navUser = {
    name: user?.name ?? "",
    email: user?.email ?? "",
    avatarUrl: user?.avatarUrl ?? "",
    role: user?.role ?? "USER",
  };

  return (
    <div className="dark min-h-screen flex flex-col bg-[#09090b] font-sans text-white">
      <DashboardShell user={navUser}>{children}</DashboardShell>

      <AIAssistant userName={navUser.name} />
    </div>
  );
}
