import { CreateRuleModal } from "@/components/CreateRuleModal";
import { DeleteRuleButton } from "@/components/DeleteRuleButton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

type RuleType = "PERCENTAGE" | "FIXED" | "HYBRID";

interface Rule {
  id: string;
  type: RuleType;
  value: number;
  destinationName: string;
  destinationAccount: string;
  destinationBank: string;
  priority: number;
  active: boolean;
  createdAt: string;
}

const TYPE_LABELS: Record<RuleType, string> = {
  PERCENTAGE: "Percentage",
  FIXED: "Fixed",
  HYBRID: "Hybrid",
};

function formatValue(rule: Rule) {
  if (rule.type === "PERCENTAGE") {
    // Stored as basis points (100 = 1%).
    return `${rule.value / 100}%`;
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(rule.value / 100);
}

async function getRules(): Promise<Rule[] | null> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const response = await fetch(`${baseUrl}/api/rules`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

export default async function RulesPage() {
  const rules = await getRules();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Rules</h1>
          <p className="text-sm text-muted-foreground">
            Manage how your salary is split across destinations.
          </p>
        </div>
        <CreateRuleModal />
      </div>

      {rules === null ? (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-sm text-destructive">
          We couldn&apos;t load your rules right now. Please refresh the page to
          try again.
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Priority</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Destination Name</TableHead>
                <TableHead>Value</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-muted-foreground"
                  >
                    No rules yet. Create your first rule to get started.
                  </TableCell>
                </TableRow>
              ) : (
                rules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell>{rule.priority}</TableCell>
                    <TableCell>{TYPE_LABELS[rule.type]}</TableCell>
                    <TableCell className="font-medium">
                      {rule.destinationName}
                    </TableCell>
                    <TableCell>{formatValue(rule)}</TableCell>
                    <TableCell className="text-right">
                      <DeleteRuleButton ruleId={rule.id} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
