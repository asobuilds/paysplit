import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { EditRuleForm } from "@/components/EditRuleForm";
import { GlassCard } from "@/components/ui/GlassCard";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditRulePage({ params }: PageProps) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { id } = await params;

  const rule = await prisma.rule
    .findFirst({
      where: { id, userId: session.userId },
    })
    .catch(() => null);

  if (!rule) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16 md:px-8">
      <Link
        href={`/rules/${rule.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Rule
      </Link>

      <GlassCard className="mt-6 p-8">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Edit Rule
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Update how funds are routed for this destination.
        </p>

        <div className="mt-6">
          <EditRuleForm
            rule={{
              id: rule.id,
              type: rule.type,
              value: rule.value,
              destinationName: rule.destinationName,
              destinationAccount: rule.destinationAccount,
              destinationBank: rule.destinationBank,
              priority: rule.priority,
            }}
          />
        </div>
      </GlassCard>
    </div>
  );
}
