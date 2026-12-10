"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Shield, ShieldCheck, Sparkles, Wallet, Zap } from "lucide-react";

import { GlassCard } from "@/components/ui/GlassCard";
import { SplitSimulator } from "@/components/marketing/SplitSimulator";
import { PersonaTabs } from "@/components/marketing/PersonaTabs";

const reveal = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.6, ease: "easeOut" },
} as const;

const gradientText =
  "bg-gradient-to-r from-emerald-400 via-teal-400 to-purple-500 bg-clip-text text-transparent";

const sectionClass =
  "py-16 md:py-24 relative flex flex-col justify-center min-h-[auto] px-6";

const PIPELINE = [
  {
    icon: Wallet,
    color: "text-emerald-400",
    top: "border-t-emerald-500",
    title: "Connect & Set",
    text: "Link your salary source securely. Set your bills, savings, and investment percentages once and let PaySplit handle the rest.",
  },
  {
    icon: Zap,
    color: "text-purple-400",
    top: "border-t-purple-500",
    title: "Automate",
    text: "The moment salary arrives, your rules fire in priority order — no polling, no delays. Funds route in real time.",
  },
  {
    icon: Sparkles,
    color: "text-blue-400",
    top: "border-t-blue-500",
    title: "Live Freely",
    text: "Watch funds flow to the right buckets automatically. Bills covered, savings growing, investments working while you sleep.",
  },
];

export default function MarketingPage() {
  return (
    <div className="relative overflow-hidden w-full">
      {/* Hero */}
      <motion.section
        {...reveal}
        className="relative min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 overflow-hidden"
      >
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/plan-notebook.jpg"
            fill
            className="object-cover object-center opacity-100 z-0"
            alt="Plan Notebook Background"
            priority
          />
          <div className="absolute inset-0 bg-black/30 z-0" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#070b14] to-transparent z-0 pointer-events-none" />
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center w-full">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight text-center mb-8">
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-slate-200 via-white to-slate-400 drop-shadow-[0_4px_15px_rgba(0,0,0,0.9)] animate-[fade-up_0.8s_ease-out_forwards] opacity-0">
              Stop managing your money.
            </span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-500 drop-shadow-[0_4px_15px_rgba(0,0,0,0.9)] animate-[fade-up_0.8s_ease-out_0.3s_forwards] opacity-0">
              Start architecting your legacy.
            </span>
          </h1>

          <div className="flex flex-wrap justify-center gap-3 md:gap-4 w-full">
            <span className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 bg-black/40 backdrop-blur-md border border-emerald-400/30 text-emerald-400 font-semibold px-5 py-2 rounded-full shadow-lg">Rent</span>
            <span className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200 bg-black/40 backdrop-blur-md border border-cyan-400/30 text-cyan-400 font-semibold px-5 py-2 rounded-full shadow-lg">Family</span>
            <span className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 bg-black/40 backdrop-blur-md border border-purple-400/30 text-purple-400 font-semibold px-5 py-2 rounded-full shadow-lg">Investments</span>
            <span className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-400 bg-black/40 backdrop-blur-md border border-pink-400/30 text-pink-400 font-semibold px-5 py-2 rounded-full shadow-lg">Dreams</span>
          </div>

          <div className="max-w-3xl mx-auto bg-black/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl mt-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-500">
            <p className="text-gray-200 text-sm md:text-base lg:text-lg leading-relaxed text-balance text-center">
              Your salary is a river of potential. Without a defined path, it evaporates into daily noise. PaySplit acts as your financial gravity. The moment your paycheck lands, we instantly split it—routing funds to your investments, securing your bills, and supporting your loved ones. Before you can even swipe. No spreadsheets. No manual transfers. Just pure, automated intention.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 w-full mt-6 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-700">
            <a
              href="/signup"
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-lg py-3 px-8 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all hover:-translate-y-1 text-center"
            >
              Get Started
            </a>
            <a
              href="/learn-more"
              className="bg-white/5 border border-white/20 text-white font-semibold text-lg py-3 px-8 rounded-full hover:bg-white/10 transition-all hover:-translate-y-1 text-center"
            >
              Learn More
            </a>
          </div>
        </div>
      </motion.section>

      {/* The Pipeline */}
      <motion.section {...reveal} className={sectionClass}>
        <div className="max-w-6xl mx-auto">
          <h2
            className={`text-3xl md:text-5xl font-bold tracking-tight mb-4 text-center ${gradientText}`}
          >
            The Pipeline
          </h2>
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            {PIPELINE.map((step) => (
              <GlassCard
                key={step.title}
                className={`p-8 border-t-2 ${step.top}`}
              >
                <div className="w-12 h-12 mb-4 rounded-full bg-white/10 flex items-center justify-center">
                  <step.icon className={`h-6 w-6 ${step.color}`} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white">
                  {step.title}
                </h3>
                <p className="text-sm text-gray-400">{step.text}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Income Simulator */}
      <motion.section {...reveal} className={sectionClass}>
        <div className="max-w-6xl mx-auto">
          <h2
            className={`text-3xl md:text-5xl font-bold tracking-tight mb-4 text-center ${gradientText}`}
          >
            Income Simulator
          </h2>
          <div className="mt-8">
            <SplitSimulator monthlyIncome={100000} />
          </div>
        </div>
      </motion.section>

      {/* Financial Peace of Mind */}
      <motion.section
        {...reveal}
        className="relative isolate overflow-hidden bg-[#09090b] py-24 px-4 md:px-8 flex flex-col justify-center min-h-[auto]"
      >
        <Image
          src="/naira-notes.jpg"
          fill
          className="object-contain object-center z-0 opacity-40"
          alt="Naira Notes"
        />
        <div className="absolute inset-0 bg-[#09090b]/70 z-0" />
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#09090b] to-transparent z-0 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#09090b] to-transparent z-0 pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto">
          <h2
            className={`text-3xl md:text-5xl font-bold tracking-tight mb-4 text-center ${gradientText}`}
          >
            Financial Peace of Mind
          </h2>
          <div className="grid md:grid-cols-2 gap-8 mt-8">
            <GlassCard className="p-6 md:p-8 border-l-4 border-l-emerald-500 bg-[#121215] border border-white/10 shadow-2xl hover:bg-white/10 transition-colors duration-300">
              <h3 className="text-xl font-semibold text-white mb-3">
                Smaller than expected salary?
              </h3>
              <p className="text-gray-400 text-base leading-relaxed">
                Our Priority Waterfall logic fills your most important bills
                first. If the amount doesn&apos;t cover your highest-priority
                bucket, the remainder carries over to the next cycle. Your
                essentials are always protected.
              </p>
            </GlassCard>
            <GlassCard className="p-6 md:p-8 border-l-4 border-l-purple-500 bg-[#121215] border border-white/10 shadow-2xl hover:bg-white/10 transition-colors duration-300">
              <h3 className="text-xl font-semibold text-white mb-3">
                Transfer failed?
              </h3>
              <p className="text-gray-400 text-base leading-relaxed">
                We retry automatically with exponential backoff. You&apos;ll
                receive an immediate in-app notification and email receipt. If
                the transfer still fails after 3 attempts, the funds return to
                your account safely.
              </p>
            </GlassCard>
          </div>
        </div>
      </motion.section>

      {/* The Old Way vs. PaySplit */}
      <motion.section {...reveal} className={sectionClass}>
        <div className="max-w-6xl mx-auto">
          <h2
            className={`text-3xl md:text-5xl font-bold tracking-tight mb-4 text-center ${gradientText}`}
          >
            The Old Way vs. PaySplit
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left: The Old Way */}
            <GlassCard className="bg-red-950/20 border border-red-500/20 rounded-2xl p-8">
              <h3 className="text-xl font-medium mb-4 text-red-400">The Old Way (Manual)</h3>
              <ul className="space-y-3 text-gray-300 text-sm">
                <li className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-red-400" viewBox="0 0 24 24">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  </svg>
                  <span>Forgotten rent leading to penalties</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-red-400" viewBox="0 0 24 24">
                    <path d="M21 16V8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8l14-3L21 16z" />
                  </svg>
                  <span>Impulse spending draining your savings</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-red-400" viewBox="0 0 24 24">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <span>Stressful manual transfers every payday</span>
                </li>
              </ul>
            </GlassCard>

            {/* Right: With PaySplit */}
            <GlassCard className="bg-emerald-950/20 border border-emerald-500/20 rounded-2xl p-8">
              <h3 className="text-xl font-medium mb-4 text-emerald-400">With PaySplit (Automated)</h3>
              <ul className="space-y-3 text-gray-300 text-sm">
                <li className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-emerald-400" viewBox="0 0 24 24">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  </svg>
                  <span>Rent 100% funded automatically</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-emerald-400" viewBox="0 0 24 24">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <span>Savings and investments locked and secured</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-emerald-400" viewBox="0 0 24 24">
                    <path d="M9 12l2 2 4-4-6-2-2 2-4-4 2-6 2-2-4 4-6 2z" />
                  </svg>
                  <span>Zero effort, zero manual transfers</span>
                </li>
              </ul>
            </GlassCard>
          </div>
        </div>
      </motion.section>

      {/* Why we built PaySplit */}
      <motion.section {...reveal} className={sectionClass}>
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <div className="relative">
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-purple-500/10 blur-3xl -z-10 rounded-full"
              />
              <GlassCard className="relative p-6 md:p-8">
                <h2 className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500 text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-6">
                  Why we built PaySplit
                </h2>
                <p className="text-slate-300 text-lg md:text-xl leading-relaxed max-w-3xl mx-auto">
                  We&apos;ve all been there — payday arrives, and despite our
                  best intentions, the{" "}
                  <span className="text-emerald-400 font-semibold">
                    money slips through our fingers
                  </span>
                  . Rent goes unpaid, savings goals gather dust, and
                  investments are postponed another month. PaySplit{" "}
                  <span className="text-cyan-400 font-semibold">
                    restores peace of mind
                  </span>{" "}
                  by{" "}
                  <span className="text-purple-400 font-semibold">
                    automating your commitments
                  </span>{" "}
                  — so your salary arrives and immediately keeps the promises
                  you made to yourself.
                </p>
              </GlassCard>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Time & Money Saved */}
      <motion.section {...reveal} className={sectionClass}>
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center bg-white/5 rounded-2xl p-6 border border-white/10">
            <div>
              <div className="text-4xl font-bold text-emerald-400">0</div>
              <div className="text-zinc-400 text-sm">Minutes spent manually transferring</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-400">100</div>
              <div className="text-zinc-400 text-sm">% on-time bill coverage</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400">3</div>
              <div className="text-zinc-400 text-sm">Seconds from deposit to full split</div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Income Simulator */}
      <motion.section {...reveal} className={sectionClass}>
        <div className="max-w-6xl mx-auto">
          <PersonaTabs />
        </div>
      </motion.section>

      {/* FAQ Accordion */}
      <motion.section {...reveal} className={sectionClass}>
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-12 bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent">
            Frequently Asked Questions
          </h2>
          <details className="glass-card border border-white/10 rounded-xl p-4 mb-4 cursor-pointer bg-white/5">
            <summary className="text-lg font-medium text-white hover:text-emerald-400">
              Can I withdraw my locked money in an emergency?
            </summary>
            <p className="text-zinc-300 text-sm mt-3 leading-relaxed">
              Yes, you can. PaySplit automatically routes your salary into predefined buckets,
              but you retain full control. Emergency withdrawals can be processed instantly
              from your PaySplit dashboard.
            </p>
          </details>
          <details className="glass-card border border-white/10 rounded-xl p-4 mb-4 cursor-pointer bg-white/5">
            <summary className="text-lg font-medium text-white hover:text-emerald-400">
              What happens if my salary comes in smaller than usual?
            </summary>
            <p className="text-zinc-300 text-sm mt-3 leading-relaxed">
              Our Priority Waterfall logic fills your most important bills first. If the amount
              doesn&apos;t cover your highest-priority bucket, the remainder carries over to the next
              cycle. Your essentials are always protected.
            </p>
          </details>
          <details className="glass-card border border-white/10 rounded-xl p-4 mb-4 cursor-pointer bg-white/5">
            <summary className="text-lg font-medium text-white hover:text-emerald-400">
              Does this work with my existing Nigerian bank account?
            </summary>
            <p className="text-zinc-300 text-sm mt-3 leading-relaxed">
              Yes. PaySplit integrates with any bank account via Paystack&apos;s instant verification.
              We support all major Nigerian banks.
            </p>
          </details>
          <details className="glass-card border border-white/10 rounded-xl p-4 cursor-pointer bg-white/5">
            <summary className="text-lg font-medium text-white hover:text-emerald-400">
              How much does it cost?
            </summary>
            <p className="text-zinc-300 text-sm mt-3 leading-relaxed">
              PaySplit offers a free tier for basic salary routing. Advanced features like
              priority waterfall and multiple account support are available at transparent
              monthly rates with no hidden fees.
            </p>
          </details>
        </div>
      </motion.section>

      {/* Final CTA */}
      <motion.section {...reveal} className={sectionClass}>
        <div className="max-w-6xl mx-auto text-center">
          <h2 className={`text-3xl md:text-5xl font-bold tracking-tight mb-8 ${gradientText}`}>
            Start keeping your promises today.
          </h2>
          <a
            href="/signup"
            className="inline-block px-6 py-3 rounded-lg font-medium bg-gradient-to-r from-emerald-500 to-emerald-400 text-black shadow-[0_0_24px_rgba(16,185,129,0.45)] hover:scale-[1.03] hover:shadow-[0_0_36px_rgba(16,185,129,0.6)] active:scale-[0.98] transition-all"
          >
            Get Started
          </a>
        </div>
      </motion.section>

      {/* Trust-First Footer */}
      <footer className="bg-[#04070d] border-t border-white/10 py-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-4 text-white">PaySplit</h3>
            <p className="text-emerald-400/80 text-sm leading-relaxed">
              PaySplit was built on a simple premise: your salary should work for you the second
              it arrives. By automating your commitments, you buy back your peace of mind.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4 text-white">Security</h3>
            <div className="grid grid-cols-3 gap-4 text-zinc-400 text-sm">
              <div>
                <Shield className="h-5 w-5 mr-2 text-emerald-400" />
                <span>256-Bit Encryption</span>
              </div>
              <div>
                <ShieldCheck className="h-5 w-5 mr-2 text-emerald-400" />
                <span>NDPR Compliant</span>
              </div>
              <div>
                <ShieldCheck className="h-5 w-5 mr-2 text-emerald-400" />
                <span>Paystack Verified</span>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4 text-white">Disclaimer</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Funds are held and processed securely via licensed financial partners. PaySplit
              does not hold a banking license. All investments carry market risk.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
