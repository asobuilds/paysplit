"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  Users,
  Laptop,
  Building,
  ShieldCheck,
  Search,
  Clock,
  TrendingUp,
} from "lucide-react";

interface PersonaTab {
  key: string;
  label: string;
  icon: typeof Users | typeof Laptop | typeof Building;
  description: string;
  story: string;
}

const personas: PersonaTab[] = [
  {
    key: "9to5",
    label: "9-to-5 Earners",
    icon: Users,
    description:
      "Automate the split of your fixed monthly paycheck. Set it once and let \
      PaySplit handle recurring distributions to savings, bills, and investments \
      every payday.",
    story:
      "Your 9-to-5 funds your peace of mind. Automate your rent, tithes, and savings \
      the second your alert drops.",
  },
  {
    key: "freelance",
    label: "Freelancers",
    icon: Laptop,
    description:
      "Income varies month to month. PaySplit's flexible rule engine adjusts \
      percentages automatically based on actual deposits, so you never miss a \
      savings goal or overpay on bills.",
    story:
      "Irregular income, regular goals. When you get paid, PaySplit immediately slices \
      off your taxes and savings before you can spend it.",
  },
  {
    key: "smallBiz",
    label: "Small Businesses",
    icon: Building,
    description:
      "Business owners can split payroll across multiple employees and categories. Set \
      priority rules so critical expenses are covered first, with remainder distributed \
      to retained earnings and owner draws.",
    story:
      "Separate payroll from profit. Route your revenue automatically so your business \
      runs itself while you sleep.",
  },
];

export function PersonaTabs() {
  const [activeTab, setActiveTab] = useState("9to5");

  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-4xl font-bold text-white mb-8 text-center">
        Who are you?
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        {personas.map((persona) => (
          <button
            key={persona.key}
            onClick={() => setActiveTab(persona.key)}
            className={`
              group w-full md:w-auto rounded-full px-8 py-4 text-lg font-bold 
              transition-all duration-300 
              ${
                activeTab === persona.key
                  ? "bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 hover:text-white"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              }
            `}
          >
            <div className="relative w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center">
              <persona.icon className="h-8 w-8" />
            </div>
            <span>{persona.label}</span>
          </button>
        ))}
      </div>

      <GlassCard className="p-6 md:p-8">
        <p className="text-zinc-300 text-lg md:text-xl leading-relaxed">
          {activeTab === "9to5"
            ? personas[0].story
            : activeTab === "freelance"
              ? personas[1].story
              : personas[2].story}
        </p>
      </GlassCard>
    </div>
  );
}