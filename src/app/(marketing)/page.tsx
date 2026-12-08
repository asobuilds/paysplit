"use client";

import React from "react";
import { Search, Shield, LayoutDashboard, TrendingUp, PiggyBank, Users, Settings, Mail, Phone, Zap, CheckCircle, Clock, Menu, X, ShieldCheck } from "lucide-react";
import { SplitSimicator } from "@/components/marketing/SplitSimulator";
import { PersonaTabs } from "@/components/marketing/PersonaTabs";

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
    <section className="relative py-20 px-6 md:px-12 md:py-32">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-4">
          Your salary, on autopilot. Zero effort, total control.
        </h1>
        <p className="text-zinc-400 text-lg mb-8 leading-relaxed">
          Automatically route your salary into Bills, Savings, and Investments based
          on rules you define. No manual transfers ever again.
        </p>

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
            Get Started
          </a>
        </div>
      </div>

      {/* Animated Flow Visual */}
      <div className="absolute -bottom-4 left-1/2 -left-1/2 transform -translate-x-1/2 transform-gpu">
        <div className="relative w-64 h-64 rounded-full bg-gradient-to-br from-emerald-500/10 to-purple-500/10 blur-[150px] overflow-hidden">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-500/20 to-purple-500/20 opacity-50 animate-pulse-slow"></div>
          <div className="relative w-full h-full">
            <div className="absolute -top-4 -left-4 w-8 h-8 rounded-full bg-white/20"></div>
            <div className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-white/20"></div>
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <circle
                cx="50%"
                cy="50%"
                r="45"
                stroke="url(gradient)"
                stroke-width="8"
                fill="none"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#10b981" />
                  <stop offset="100%" stop-color="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            {/* Salary node */}
            <g className="absolute top-1/2 left-1/2 -transform -translate-x-1/2 -translate-y-1/2">
              <rect x="0" y="0" width="20" height="20" fill="#10b981" rx="3" />
              <text
                x="50%"
                y="50%"
                fill="white"
                font-size="10"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                Salary
              </text>
            </g>
            {/* Split cards */}
            <g
              className="absolute"
              transform="translate(0, 20)"
            >
              <rect
                x="-40"
                y="-20"
                width="40"
                height="20"
                fill="url(gradient)"
                rx="2"
              />
              <text
                x="50%"
                y="50%"
                fill="white"
                font-size="8"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                Bills (50%)
              </text>
            </g>
            <g
              transform="translate(80, 0)"
              className="absolute"
            >
              <rect x="0" y="-10" width="40" height="20" fill="#8b5cf6" rx="2" />
              <text
                x="50%"
                y="50%"
                fill="white"
                font-size="8"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                Invest (20%)
              </text>
            </g>
            <g
              transform="translate(-80, 0)"
              className="absolute"
            >
              <rect x="0" y="-10" width="40" height="20" fill="#f6e05c" rx="2" />
              <text
                x="50%"
                y="50%"
                fill="white"
                font-size="8"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                Savings (20%)
              </text>
            </g>
            <g
              transform="translate(0, 40)"
              className="absolute"
            >
              <rect x="-40" y="0" width="40" height="20" fill="#38bdf8" rx="2" />
              <text
                x="50%"
                y="50%"
                fill="white"
                font-size="8"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                Flex (10%)
              </text>
            </g>
          </div>
        </div>
      </div>
    </section>

    {/* Interactive Split Simulator */}
    <section className="py-24 px-6 md:px-12 bg-[#070b14]">
      <div className="max-w-3xl mx-auto">
        <SplitSimicator monthlyIncome={100000} />
      </div>
    </section>

    {/* How It Works */}
    <section className="py-24 px-6 md:px-12">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-6">
          How It Works in 3 Steps
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="group bg-[#181f2e] border border-white/10 rounded-2xl p-6">
            <div className="h-12 w-12 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
              <CheckCircle className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="font-semibold text-white">1. Connect Account</h3>
            <p className="text-zinc-300 text-sm mt-2">
              Link your bank account securely via Paystack. Instant verification.
            </p>
          </div>
          <div className="group bg-[#181f2e] border border-white/10 rounded-2xl p-6">
            <div className="h-12 w-12 rounded-full bg-purple-500/20 flex items-center justify-center mb-4">
              <TrendingUp className="h-5 w-5 text-purple-400" />
            </div>
            <h3 className="font-semibold text-white">2. Set Rules</h3>
            <p className="text-zinc-300 text-sm mt-2">
              Choose percentages for Bills, Savings, and Investments. Or use preset
              templates.
            </p>
          </div>
          <div className="group bg-[#181f2e] border border-white/10 rounded-2xl p-6">
            <div className="h-12 w-12 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
              <Clock className="h-4 w-4 text-emerald-400" />
            </div>
            <h3 className="font-semibold text-white">3. Get Paid</h3>
            <p className="text-zinc-300 text-sm mt-2">
              Every payday, PaySplit auto-routes your salary. Sit back and watch.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Persona Tabs */}
    <section className="py-24 px-6 md:px-12 bg-[#070b14]">
      <div className="max-w-4xl mx-auto">
        <PersonaTabs />
      </div>
    </section>

    {/* Security & Compliance Banner */}
    <section className="py-6 px-6 bg-gradient-to-b from-[#10b981]/5 to-[#ec4899]/5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          <span className="text-zinc-300 font-medium">
            Bank-grade Encryption & 2FA
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Search className="h-5 w-5 text-purple-400" />
          <span className="text-zinc-300 font-medium">
            NDPR/GDPR Data Protection
          </span>
        </div>
        <Shield className="h-5 w-5 text-emerald-400" />
        <span className="text-zinc-300 font-medium">
          Paystack Processing
          </span>
        </div>
    </section>

    {/* Failure Transparency */}
    <section className="py-24 px-6 md:px-12">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl md:text-3xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-6">
          What Happens If Things Go Wrong?
        </h2>
        <div className="prose prose-invert max-w-2xl mx-auto">
          <p>
            <strong>My salary is smaller than expected?</strong> Our Priority Waterfall
            logic fills your most important bills first. If the amount doesn't cover
            your highest-priority bucket, the remainder carries over to the next
            cycle. Your essentials are always protected.
          </p>
          <p>
            <strong>A transfer fails?</strong> We retry automatically with exponential
            backoff. You'll receive an immediate in-app notification and email
            receipt. If the transfer still fails after 3 attempts, the funds return
            to your account safely.
          </p>
        </div>
      </div>
    </section>
  </main>
);
}
