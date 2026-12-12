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
    prisma.user
      .findUnique({
        where: { id: userId },
        select: {
          name: true,
          email: true,
          avatarUrl: true,
          expectedSalaryDate: true,
        },
      })
      .catch(() => null),
    prisma.rule
      .findMany({
        where: { userId, active: true },
        orderBy: { priority: "asc" },
        select: { type: true, value: true, destinationName: true, active: true },
      })
      .catch(() => []),
    prisma.goal
      .findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        select: { name: true, targetAmount: true, currentAmount: true },
      })
      .catch(() => []),
  ]);

  if (!user) {
    redirect("/login");
  }

  const serializedRules = rules.map((r) => ({
    type: r.type,
    value: r.value,
    destinationName: r.destinationName,
    active: r.active,
  }));

  const serializedGoals = goals.map((g) => ({
    name: g.name,
    targetAmount: g.targetAmount,
    currentAmount: g.currentAmount,
  }));

  const serializedUser = {
    name: user.name ?? "",
    email: user.email,
    avatarUrl: user.avatarUrl ?? "",
    expectedSalaryDate: user.expectedSalaryDate ?? null,
  };

  return (
    <MeHub
      user={serializedUser}
      rules={serializedRules}
      goals={serializedGoals}
      userId={userId}
    />
  );
}
