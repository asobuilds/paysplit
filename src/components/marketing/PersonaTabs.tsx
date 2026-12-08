"use client";

import { useState } from "react";
 import { Users, Laptop, Building } from "lucide-react";

interface PersonaTab {
  key: string;
  label: string;
  icon: typeof Users | typeof Laptop | typeof Building;
  description: string;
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
  },
  {
    key: "freelance",
    label: "Freelancers",
    icon: Laptop,
    description:
      "Income varies month to month. PaySplit's flexible rule engine adjusts \
      percentages automatically based on actual deposits, so you never miss a \
      savings goal or overpay on bills.",
  },
  {
    key: "smallBiz",
    label: "Small Businesses",
    icon: Building,
    description:
      "Business owners can split payroll across multiple employees and categories. Set priority rules so critical expenses are covered first, with remainder distributed to retained earnings and owner draws.",
  },
];

export function PersonaTabs() {
  const [activeTab, setActiveTab] = useState("9to5");

  return (
    <div className="prose prose-invert max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">I'm a</h2>

      <div className="grid grid-cols-3 gap-2 mb-8">
        {personas.map((persona) => (
          <button
            key={persona.key}
            onClick={() => setActiveTab(persona.key)}
            className={`
              rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === persona.key
                  ? "bg-[#2d3a50] text-white"
                  : "text-zinc-400 hover:bg-[#253045] hover:text-white"
              }
            `}
          >
            <persona.icon className="h-4 w-4 mr-2" />
            <span>{persona.label}</span>
          </button>
        ))}
      </div>

      <div>
        <p className="text-zinc-300 text-lg">{personas[0].description}</p>
      </div>
    </div>
  );
}