"use client";

import { useState, type FormEvent } from "react";
import {
  BookOpen,
  ChevronDown,
  LifeBuoy,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "How does the split engine work?",
    answer:
      "When a pay cycle runs, PaySplit applies your active rules in priority order and allocates the incoming amount across your beneficiaries. Percentage and fixed rules can be combined.",
  },
  {
    question: "Why is my KYC pending?",
    answer:
      "KYC completes after BVN verification succeeds. If it stays pending, confirm your BVN details, then contact support with your ticket reference so we can investigate.",
  },
  {
    question: "How do I add a beneficiary?",
    answer:
      "Open Beneficiaries from the sidebar, choose Add Beneficiary, then provide the recipient name, bank, and 10-digit account number.",
  },
  {
    question: "When are payouts executed?",
    answer:
      "Payouts run when a pay cycle is triggered, either automatically on your salary date or manually from the dashboard.",
  },
  {
    question: "Can I pause or edit a split rule?",
    answer:
      "Yes. Open Split Rules and use the active toggle to pause a rule, or choose Edit from the rule menu to update its amount, destination, or priority.",
  },
];

export function ContactSupportCenter() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!subject.trim() || !message.trim()) {
      toast.error("Please add a subject and message.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Failed to create support ticket.");
      }

      toast.success(`Ticket #${data.ticketId} created`, {
        description: "Our support team will follow up shortly.",
      });
      setSubject("");
      setMessage("");
    } catch (submitError) {
      const nextError =
        submitError instanceof Error
          ? submitError.message
          : "Failed to create support ticket.";
      setError(nextError);
      toast.error(nextError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#09090b] p-4 md:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header>
          <p className="flex items-center gap-2 text-sm font-medium text-[#33A7F5]">
            <LifeBuoy className="h-4 w-4" />
            Support
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
            Help Center
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Find answers to common questions or open a support ticket.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <section className="rounded-2xl border border-white/10 bg-[#121212] p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#33A7F5]/20 bg-[#33A7F5]/10 text-[#33A7F5]">
                <LifeBuoy className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Contact Support
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  Tell us what happened and we will get back to you.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject" className="text-gray-300">
                  Subject
                </Label>
                <Input
                  id="subject"
                  name="subject"
                  required
                  minLength={3}
                  maxLength={120}
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="e.g. Payout not received"
                  disabled={loading}
                  aria-describedby="subject-hint"
                  className="h-12 rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-white placeholder:text-gray-500 focus:border-[#33A7F5] focus-visible:ring-1 focus-visible:ring-[#33A7F5]"
                />
                <p id="subject-hint" className="text-xs text-gray-500">
                  3–120 characters.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-gray-300">
                  Message
                </Label>
                <textarea
                  id="message"
                  name="message"
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={6}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Share as much detail as you can..."
                  disabled={loading}
                  aria-describedby="message-hint"
                  className="w-full resize-y rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#33A7F5] focus:ring-1 focus:ring-[#33A7F5] disabled:cursor-not-allowed disabled:opacity-60"
                />
                <p id="message-hint" className="text-xs text-gray-500">
                  10–5000 characters. Do not include your BVN or card details.
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-300"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full gap-2 rounded-lg bg-[#33A7F5] text-white transition-colors hover:bg-[#33A7F5]/80 disabled:opacity-60 sm:w-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating ticket...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Ticket
                  </>
                )}
              </Button>
            </form>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              Quick Links
            </h2>

            <a
              href="#faq"
              className="group rounded-2xl border border-white/10 bg-[#121212] p-5 transition-colors hover:border-[#33A7F5]/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#33A7F5]/20 bg-[#33A7F5]/10 text-[#33A7F5]">
                <BookOpen className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-semibold text-white">
                Help Center
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Browse frequently asked questions.
              </p>
            </a>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("open-ai-assistant"))
              }
              className="group rounded-2xl border border-white/10 bg-[#121212] p-5 text-left transition-colors hover:border-[#33A7F5]/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#33A7F5]/20 bg-[#33A7F5]/10 text-[#33A7F5]">
                <MessageCircle className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-semibold text-white">Live Chat</p>
              <p className="mt-1 text-xs text-gray-400">
                Open the AI assistant for instant help.
              </p>
            </button>

            <a
              href="mailto:support@paysplit.app"
              className="group rounded-2xl border border-white/10 bg-[#121212] p-5 transition-colors hover:border-[#33A7F5]/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#33A7F5]/20 bg-[#33A7F5]/10 text-[#33A7F5]">
                <Mail className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-semibold text-white">
                Email Support
              </p>
              <p className="mt-1 text-xs text-gray-400">support@paysplit.app</p>
            </a>
          </section>
        </div>

        <section
          id="faq"
          className="rounded-2xl border border-white/10 bg-[#121212] p-6"
        >
          <h2 className="text-lg font-semibold text-white">
            Frequently Asked Questions
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Quick answers to the questions we hear most.
          </p>

          <div className="mt-5 divide-y divide-white/5">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              const panelId = `faq-panel-${index}`;
              const buttonId = `faq-button-${index}`;

              return (
                <div key={faq.question}>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-white transition-colors hover:text-[#33A7F5]"
                  >
                    {faq.question}
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-gray-500 transition-transform",
                        isOpen && "rotate-180 text-[#33A7F5]"
                      )}
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isOpen}
                    className="pb-4 text-sm leading-relaxed text-gray-400"
                  >
                    {faq.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
