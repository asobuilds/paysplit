import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { SettingsForm } from "@/components/SettingsForm";
import {
  Reveal,
} from "@/components/motion/Reveal";
import { GlassCard } from "@/components/ui/GlassCard";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { userId } = session;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="w-full min-h-screen bg-[#09090b]">
      <div className="mx-auto max-w-3xl px-4 md:px-8 py-12">
        <Reveal>
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Account Settings
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Manage your profile and security.
            </p>
          </div>
        </Reveal>

        <SettingsForm
          initialName={user.name ?? ""}
          email={user.email}
        />
      </div>
    </div>
  );
}
