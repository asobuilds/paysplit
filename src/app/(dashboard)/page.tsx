import { prisma } from "@/lib/prisma";
import { PayCycleTable } from "@/components/PayCycleTable";
import { SimulatePayCycleForm } from "@/components/SimulatePayCycleForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const MOCK_USER_ID = "user_123";

export default async function DashboardPage() {
  const payCycles = await prisma.payCycle.findMany({
    where: { userId: MOCK_USER_ID },
    include: { splits: { include: { rule: true } } },
    orderBy: { createdAt: "desc" },
  });

  const totalCycles = payCycles.length;
  const totalRouted = payCycles
    .filter((cycle: { status: string }) => cycle.status === "COMPLETED")
    .reduce(
      (sum: number, cycle: { grossAmount: number }) => sum + cycle.grossAmount,
      0
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-4">
        <Card className="flex-1">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Cycles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCycles}</div>
          </CardContent>
        </Card>
        <Card className="flex-1">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Routed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₦{(totalRouted / 100).toLocaleString("en-NG")}
            </div>
          </CardContent>
        </Card>
      </div>

      <SimulatePayCycleForm />

      <PayCycleTable payCycles={payCycles} />
    </div>
  );
}
