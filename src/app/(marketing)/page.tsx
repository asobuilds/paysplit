"use client";

import React from "react";
import {
  Search,
  Shield,
  LayoutDashboard,
  TrendingUp,
  PiggyBank,
  Users,
  Settings,
  Mail,
  Phone,
  Zap,
  CheckCircle,
  Clock,
  Menu,
  X,
  ShieldCheck,
  Users as UsersIcon,
  Laptop,
  Building,
} from "lucide-react";

import { GlassCard } from "@/components/ui/GlassCard";
import { SplitSimicator } from "@/components/marketing/SplitSimulator";
import { PersonaTabs } from "@/components/marketing/PersonaTabs";
import { motion, AnimatePresence } from "framer-motion";

export default function MarketingPage() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <main className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#181f2e] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/"
            className="text-2xl font-bold text-white tracking-wider"
          >
            PaySplit
          </a>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden w-10 h-10 rounded-lg bg-[#2d3a50] flex items-center justify-center"
          >
            <Menu className="h-5 w-5 text-white" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xl">
          <div className="flex flex-col h-screen pt-20 px-6 gap-4">
            <a href="/" className="text-2xl font-bold text-white hover:text-emerald-400">Home</a>
            <a href="/learn-more" className="text-2xl font-bold text-white hover:text-emerald-400">Learn More</a>
            <a href="/signup" className="text-2xl font-bold text-white hover:text-emerald-400">Get Started</a>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-6 right-6 text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative py-24 px-6 md:px-12 md:py-32">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-7xl md:text-8xl font-extrabold leading-tight mb-6">
            <span className="bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
              Keep the promises you made to yourself.
            </span>
          </h1>
          <p className="flex flex-wrap items-center gap-2 mb-10 max-w-2xl mx-auto">
          <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-zinc-400">
            Rent
          </span>
          <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-emerald-400">
            Investments
          </span>
          <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-purple-400">
            Family
          </span>
          <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-pink-500">
            Dreams
          </span>
        </p>
        <p className="text-zinc-400 text-base md:text-lg leading-relaxed mb-10 max-w-2xl mx-auto">
          Your salary arrives and immediately routes to where it matters. No manual transfers. Just effortless automation.
        </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/learn-more"
              className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-black font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-[1.05] transition-transform px-8 py-3 rounded-full text-lg"
            >
              Learn More
            </a>
            <a
              href="/signup"
              className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-black font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-[1.05] transition-transform px-8 py-3 rounded-full text-lg"
            >
              Create Your Free Account
            </a>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-24 px-6 md:px-12 bg-[#070b14]">
        <div className="max-w-4xl mx-auto">
          <GlassCard className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 md:p-12">
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-8 text-center">
              Why we built PaySplit
            </h2>
            <p className="text-gray-300 leading-relaxed text-lg">
              We've all been there — payday arrives, and despite our best intentions, the
              money slips through our fingers. Rent goes unpaid, savings goals gather dust,
              and investments are postponed another month. It's not for lack of discipline;
              it's because we force humans to manually move funds, creating friction at
              every step. PaySplit restores peace of mind by automating your commitments.
              Your salary arrives, and it immediately keeps the promises you made to
              yourself — to your future, your family, and your peace of mind.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* Interactive Split Simulator */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-6xl mx-auto">
          <GlassCard className="p-8 md:p-12 mx-auto">
            <h2 className="text-4xl font-bold text-white mb-6">Monthly Income Simulator</h2>
            <SplitSimicator monthlyIncome={100000} />
          </GlassCard>
        </div>
      </section>

      {/* How It Works - Pipeline */}
      <section className="py-24 px-6 md:px-12 relative">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-12 text-center">
            The Pipeline
          </h2>

          {/* Connecting line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/10 z-[-1] transform -translate-y-1/2" />

          {/* Step 1: Connect & Set */}
          <GlassCard className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center hover:border-emerald-500/50">
            <div className="relative inline-block mb-6">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 mx-auto mb-4 flex items-center justify-center">
                <svg className="h-8 w-8 text-emerald-400" viewBox="0 0 24 24">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                </svg>
              </div>
              <div className="absolute -inset-0 rounded-full opacity-30 blur-[30px] bg-emerald-500/30"></div>
            </div>
            <h3 className="text-2xl font-bold mb-4">Connect & Set</h3>
            <p className="text-zinc-400 text-base">
              Link your bank account securely via Paystack. Set your bill, savings, and
              investment percentages once and let PaySplit handle the rest.
            </p>
          </GlassCard>

          {/* Step 2: Automate */}
          <GlassCard className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center hover:border-purple-500/50">
            <div className="relative inline-block mb-6">
              <div className="w-20 h-20 rounded-full bg-purple-500/20 mx-auto mb-4 flex items-center justify-center">
                <svg className="h-8 w-8 text-purple-400" viewBox="0 0 24 24">
                  <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v14m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0l8-3 2 8-8 2L7 23m0-9l-8 3-2-8 8-2m8 0v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
                </svg>
              </div>
              <div className="absolute -inset-0 rounded-full opacity-30 blur-[30px] bg-purple-500/30"></div>
            </div>
            <h3 className="text-2xl font-bold mb-4">Automate</h3>
            <p className="text-zinc-400 text-base">
              Your rules come to life the moment salary hits your account. No polling,
              no delays — real-time automation that works while you focus on what matters.
            </p>
          </GlassCard>

          {/* Step 3: Live Freely */}
          <GlassCard className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center hover:border-blue-500/50">
            <div className="relative inline-block mb-6">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 mx-auto mb-4 flex items-center justify-center">
                <svg className="h-8 w-8 text-emerald-400" viewBox="0 0 24 24">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <div className="absolute -inset-0 rounded-full opacity-30 blur-[30px] bg-emerald-500/30"></div>
            </div>
            <h3 className="text-2xl font-bold mb-4">Live Freely</h3>
            <p className="text-zinc-400 text-base">
              Watch your money flow to the right buckets automatically. Sleep soundly
              knowing your bills are covered, your savings are growing, and your
              investments are working for you.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* Persona Tabs */}
      <section className="py-24 px-6 md:px-12 bg-[#070b14]">
        <div className="max-w-6xl mx-auto">
          <PersonaTabs />
        </div>
      </section>

      {/* Financial Peace of Mind */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-12 text-center">
            Financial Peace of Mind
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <GlassCard className="border-l-4 border-l-emerald-500">
              <h3 className="text-white font-bold mb-6">Smaller than expected salary?</h3>
              <p className="text-gray-400 text-lg">
                Our Priority Waterfall logic fills your most important bills first. If the
                amount doesn't cover your highest-priority bucket, the remainder carries
                over to the next cycle. Your essentials are always protected.
              </p>
            </GlassCard>
            <GlassCard className="border-l-4 border-l-purple-500">
              <h3 className="text-white font-bold mb-4">Transfer failed?</h3>
              <p className="text-gray-400 text-lg">
                We retry automatically with exponential backoff. You'll receive an immediate
                in-app notification and email receipt. If the transfer still fails after 3
                attempts, the funds return to your account safely.
              </p>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 md:px-12 bg-gradient-to-b from-[#070b14] to-[#181f2e]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl md:text-6xl font-extrabold leading-tight mb-8">
            Start keeping your promises today.
          </h2>
          <a
            href="/signup"
            className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-black font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-[1.05] transition-transform px-8 py-4 rounded-full text-xl"
          >
            Create Your Free Account
          </a>
        </div>
      </section>
    </main>
  );
}