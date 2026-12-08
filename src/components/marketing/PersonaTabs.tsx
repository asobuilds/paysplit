"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Building, Laptop, Users } from "lucide-react";

interface PersonaTab {
  key: string;
  label: string;
  icon: typeof Users | typeof Laptop | typeof Building;
  story: string;
}

const personas: PersonaTab[] = [
  {
    key: "9to5",
    label: "9-to-5 Earners",
    icon: Users,
    story:
      "Chinedu earns ₦350k/mo → Auto-splits 40% to Rent & 20% to Savings → Saved ₦840k in 12 months without thinking.",
  },
  {
    key: "freelance",
    label: "Freelancers",
    icon: Laptop,
    story:
      "Amaka gets irregular client payments → System auto-deducts 15% for Tax & drip-feeds ₦50k every Monday as a steady salary.",
  },
  {
    key: "smallBiz",
    label: "Small Businesses",
    icon: Building,
    story:
      "Tunde's store makes daily sales → Every payout splits 60% Inventory, 25% Payroll, 15% Profit.",
  },
];

export function PersonaTabs() {
  const [activeTab, setActiveTab] = useState("9to5");
  const active = personas.find((p) => p.key === activeTab);

  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-center mb-8 bg-gradient-to-r from-emerald-400 via-teal-400 to-purple-500 bg-clip-text text-transparent">
        Who are you?
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
        {personas.map((persona) => {
          const isActive = activeTab === persona.key;
          return (
            <button
              key={persona.key}
              onClick={() => setActiveTab(persona.key)}
              className={`flex flex-col items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-300 ${
                isActive
                  ? "border-emerald-400/30 bg-emerald-400/10 text-white shadow-[0_0_20px_rgba(16,185,129,0.25)]"
                  : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  isActive
                    ? "bg-emerald-400/20 text-emerald-300"
                    : "bg-white/10 text-gray-300"
                }`}
              >
                <persona.icon className="h-4 w-4" />
              </span>
              <span>{persona.label}</span>
            </button>
          );
        })}
      </div>

      <GlassCard className="p-6 md:p-8">
        <motion.p
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="text-base text-gray-300 leading-relaxed">
          {active?.story}
        </motion.p>
      </GlassCard>
    </div>
  );
}
