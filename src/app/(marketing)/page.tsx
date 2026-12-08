import { Search, Shield, LayoutDashboard, TrendingUp, PiggyBank, ShieldCheck, Lupe, Users } from "lucide-react";

export default function MarketingPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="relative overflow-x-hidden">
        {/* Abstract background blobs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-4 -right-4 sm:-right-10 h-96 w-96 rounded-full bg-emerald-500/15 blur-[150px] sm:blur-[250px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-4 sm:left-1/2 -left-1/2 sm:-left-1/4 h-64 w-64 rounded-full bg-purple-500/15 blur-[150px]"
        />

        {/* Hero Section */}
        <section className="relative py-16 sm:py-24 px-6 sm:px-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl sm:text-6xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-6">
              PaySplit. Your salary, on autopilot.
            </h1>
            <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-8 leading-relaxed">
              Automatically route your salary into savings, transfers, and investments based on rules you define. No manual transfers ever again.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/signup"
                className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-black font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-[1.05] transition-transform px-8 py-3 rounded-full text-lg"
              >
                Get Started
              </a>
              <a
                href="/features"
                className="border border-white/10 text-white font-medium rounded-full px-6 py-3 hover:bg-white/5 transition-colors"
              >
                Learn More
              </a>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="padding-y-24 bg-[#070b14]">
          <div className="max-w-7xl mx-auto px-6 sm:px-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Feature 1 */}
              <div className="group bg-[#181f2e] border border-white/10 rounded-2xl p-6 backdrop-blur-xl hover:border-emerald-500/30 hover:bg-[#10b981]/5 transition-colors">
                <div className="h-12 w-12 group-hover:bg-emerald-500/20 group-hover/rounded-full flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Automated Splits</h3>
                <p className="text-zinc-400 mt-2">
                  Set rules once and let PaySplit automatically distribute every salary payment according to your priorities.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="group bg-[#181f2e] border border-white/10 rounded-2xl p-6 hover:border-purple-500/30 group-hover:bg-[#a78bfa]/5 transition-colors">
                <div className="h-12 w-12 group-hover:bg-purple-500/20 group-hover/rounded-full flex items-center justify-center mb-4">
                  <PiggyBank className="h-6 w-6 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Savings Goals</h3>
                <p className="text-zinc-400 mt-2">
                  Define savings targets and watch your balance grow automatically toward your financial goals.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group bg-[#181f2e] border border-white/10 rounded-2xl p-6 hover:border-emerald-500/30 group-hover:bg-[#10b981]/5 transition-colors">
                <div className="h-12 w-12 group-hover:bg-emerald-500/20 group-hover/rounded-full flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Investments</h3>
                <p className="text-zinc-400 mt-2">
                  Allocate funds to investment vehicles automatically, rebalancing your portfolio based on your rules.
                </p>
              </div>

              {/* Feature 4 - conditional for mobile */}
              <div className="group bg-[#181f2e] border border-white/10 rounded-2xl p-6 hover:border-purple-500/30 group-hover:bg-[#a78bfa]/5 transition-colors hidden sm:block">
                <div className="h-12 w-12 group-hover:bg-purple-500/20 group-hover/rounded-full flex items-center justify-center mb-4">
                  <ShieldCheck className="h-6 w-6 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Financial Security</h3>
                <p className="text-zinc-400 mt-2">
                  Built-in safeguards ensure your money is routed only to verified recipients and accounts.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="padding-y-24 bg-[--background]">
          <div className="max-w-7xl mx-auto px-6 sm:px-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-6">
                  How It Works
                </h2>
                <p className="text-zinc-400 text-lg mb-8">
                  Getting started is simple. Just set your rules, receive your salary, and let PaySplit handle the rest.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start items-baseline">
                    <div className="relative w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-emerald-400">1</span>
                    </div>
                    <div className="pl-3">
                      <h3 className="font-semibold text-white">Set Rules</h3>
                      <p className="text-zinc-400 text-sm">
                        Define how your salary splits across savings, transfers, and investments.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start items-baseline">
                    <div className="relative w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-purple-400">2</span>
                    </div>
                    <div className="pl-3">
                      <h3 className="font-semibold text-white">Get Paid</h3>
                      <p className="text-zinc-400 text-sm">
                        Your salary arrives in your account as usual.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start items-baseline">
                    <div className="relative w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-emerald-400">3</span>
                    </div>
                    <div className="pl-3">
                      <h3 className="font-semibold text-white">We Split</h3>
                      <p className="text-zinc-400 text-sm">
                        PaySplit automatically routes funds to your defined destinations.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Illustration placeholder */}
              <div className="relative pt-20">
                <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/10 to-purple-500/10 rounded-3xl opacity-50 blur-lg"></div>
                <div className="absolute inset-0 rounded-3xl bg-[#181f2e] overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-3/4 bg-gradient-to-b from-[#181f2e] to transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-gradient-to-t from transparent to transparent"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="padding-y-24 bg-[#070b14]">
          <div className="max-w-6xl mx-auto px-6 sm:px-12">
            <div className="text-center mb-12">
              <h2 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent mb-4">
                What Users Say
              </h2>
              <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
                Join thousands of Nigerians who've taken control of their salary routing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Testimonial 1 */}
              <div className="bg-[#181f2e] border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-emerald-400">U</span>
                  </div>
                  <Users className="h-5 w-5 text-emerald-400" />
                </div>
                <p className="text-zinc-300 text-base leading-relaxed">
                  "PaySplit has completely changed how I manage my money. Automated splits saved me hours each month."
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <div className="relative w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-emerald-400">J</span>
                  </div>
                  <div>
                    <p className="font-medium text-white">Jennifer O.</p>
                    <p className="text-zinc-400 text-sm">Abuja, Nigeria</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="bg-[#181f2e] border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-purple-400">A</span>
                  </div>
                  <Users className="h-5 w-5 text-purple-400" />
                </div>
                <p className="text-zinc-300 text-base leading-relaxed">
                  "The investment automation feature helped me start my portfolio without any effort. Highly recommended!"
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <div className="relative w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-purple-400">D</span>
                  </div>
                  <div>
                    <p className="font-medium text-white">David K.</p>
                    <p className="text-zinc-400 text-sm">Lagos, Nigeria</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 3 */}
              <div className="bg-[#181f2e] border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-emerald-400">M</span>
                  </div>
                  <Users className="h-5 w-5 text-emerald-400" />
                </div>
                <p className="text-zinc-300 text-base leading-relaxed">
                  "Now I have multiple savings goals running in the background. My emergency fund is already 3 months deep!"
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <div className="relative w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-emerald-400">M</span>
                  </div>
                  <div>
                    <p className="font-medium text-white">Maya S.</p>
                    <p className="text-zinc-400 text-sm">Port Harcourt, Nigeria</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}