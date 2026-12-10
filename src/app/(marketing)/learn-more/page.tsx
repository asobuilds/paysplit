import Image from "next/image";
import { Shield, TrendingUp, ShieldCheck, Zap, CheckCircle, Clock, Search } from "lucide-react";

export default function LearnMorePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <Image
        src="/coins.jpg"
        fill
        className="object-cover object-center z-0 opacity-80"
        alt="Coins Background"
        priority
      />
      <div className="absolute inset-0 bg-[#09090b]/40 z-0" />

      <div className="relative z-10 py-24 px-6 md:px-12">
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-6 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
          PaySplit Architecture
        </h1>
        <p className="text-white text-lg mb-12 max-w-2xl [text-shadow:0_2px_8px_rgba(0,0,0,0.9)]">
          A modern fintech engine designed for reliability, transparency, and
          automatic salary routing.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Event-Driven Triggers */}
          <div className="group bg-[#121215] border border-white/10 rounded-2xl p-6 shadow-2xl hover:border-emerald-500/30 transition-colors">
            <div className="h-12 w-12 group-rounded-full bg-emerald-500/20 group-hover:bg-emerald-500/30 group-hover/rounded-full flex items-center justify-center mb-4">
              <Zap className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">Event-Driven Triggers</h3>
            <p className="text-zinc-300 mt-2">
              PaySplit listens for salary events in real-time. As soon as a payroll
              deposit is detected, the rule engine triggers automatically—no polling,
              no delays.
            </p>
          </div>

          {/* Direct Bucket Spending */}
          <div className="group bg-[#121215] border border-white/10 rounded-2xl p-6 shadow-2xl hover:border-purple-500/30 transition-colors">
            <div className="h-12 w-12 group-rounded-full bg-purple-500/20 group-hover:bg-purple-500/30 group-hover/rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-6 w-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">Direct Bucket Spending</h3>
            <p className="text-zinc-300 mt-2">
              Funds are allocated directly into predefined buckets (savings, investments,
              bills) without passing through a general account, reducing friction and
              oversight.
            </p>
          </div>

          {/* Safe Locks */}
          <div className="group bg-[#121215] border border-white/10 rounded-2xl p-6 shadow-2xl hover:border-emerald-500/30 transition-colors">
            <div className="h-12 w-12 group-rounded-full bg-emerald-500/20 group-hover:bg-emerald-500/30 group-hover/rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">Safe Locks</h3>
            <p className="text-zinc-300 mt-2">
              Rule sets can be locked for a set period, preventing accidental changes
              during a pay cycle. Locks can only be released by the account owner.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-12 border-t border-white/10">
          <h2 className="text-2xl font-semibold text-white mb-4">Built on Trust</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="h-6 w-6 rounded-full bg-emerald-500/20 flex items-center justify-center mb-2">
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
              </div>
              <p className="text-zinc-300 text-sm">Bank-grade encryption</p>
            </div>
            <div>
              <div className="h-6 w-6 rounded-full bg-purple-500/20 flex items-center justify-center mb-2">
                <Zap className="h-3 w-3 text-purple-400" />
              </div>
              <p className="text-zinc-300 text-sm">NDPR/GDPR compliant</p>
            </div>
          </div>
        </div>

        <footer className="relative z-10 bg-[#09090b]/80 backdrop-blur-lg border-t border-white/10 py-8 mt-16">
          <p className="text-gray-400 text-sm text-center">
            PaySplit © 2026 — Automated salary routing. Built for the future.
          </p>
        </footer>
      </div>
    </main>
  );
}