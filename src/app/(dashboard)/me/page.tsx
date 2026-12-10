import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { MeHub } from "@/components/MeHub";

export const dynamic = "force-dynamic";

export default async function MePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { userId } = session;

  const [user, rules, goals] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, avatarUrl: true },
    }),
    prisma.rule.findMany({
      where: { userId, active: true },
      orderBy: { priority: "asc" },
      select: { type: true, value: true, destinationName: true, active: true },
    }),
    prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { name: true, targetAmount: true, currentAmount: true },
    }),
  ]);

  if (!user) {
    redirect("/login");
  }

  const serializedGoals = goals.map((g) => ({
    name: g.name,
    targetAmount: g.targetAmount,
    currentAmount: g.currentAmount,
  }));

  return (
    <MeHub
      user={{ name: user.name ?? "", email: user.email, avatarUrl: user.avatarUrl ?? "" }}
      rules={rules}
      goals={serializedGoals}
      userId={userId}
    />
  );
}
