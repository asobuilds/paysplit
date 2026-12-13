"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User, X } from "lucide-react";

import { cn } from "@/lib/utils";

interface AIAssistantProps {
  userName?: string;
}

interface ChatMessage {
  id: number;
  role: "assistant" | "user";
  text: string;
}

function formatNaira(amount: number) {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

export function AIAssistant({ userName }: AIAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idRef = useRef(0);

  const displayName = userName?.trim() || "there";

  useEffect(() => {
    idRef.current = 1;
    setMessages([
      {
        id: 0,
        role: "assistant",
        text: `Hi ${displayName}! I'm your AI Financial Advisor. What is your estimated monthly income?`,
      },
    ]);
  }, [displayName]);

  useEffect(() => {
    if (!open) return;
    const node = scrollRef.current;
    if (node) {
      node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
    }
  }, [messages, typing, open]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener("open-ai-assistant", handleOpen);
    return () => window.removeEventListener("open-ai-assistant", handleOpen);
  }, []);

  function buildAdvice(income: number) {
    const needs = income * 0.5;
    const wants = income * 0.3;
    const savings = income * 0.2;

    return [
      `Based on an income of ${formatNaira(income)}, I suggest:`,
      `1. 50% (${formatNaira(needs)}) to Rent/Bills — a Fixed rule.`,
      `2. 30% (${formatNaira(wants)}) to Lifestyle/Fun — a Percentage rule.`,
      `3. 20% (${formatNaira(savings)}) to Savings — a Percentage rule.`,
      `Would you like me to auto-create these rules?`,
    ].join("\n");
  }

  function pushMessage(role: ChatMessage["role"], text: string) {
    setMessages((prev) => [...prev, { id: idRef.current++, role, text }]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (typing) return;

    const numeric = Number(input.replace(/[^0-9.]/g, ""));

    if (!Number.isFinite(numeric) || numeric <= 0) {
      pushMessage(
        "assistant",
        "Please enter a valid monthly income in Naira (for example, 500000)."
      );
      return;
    }

    pushMessage("user", input.trim());
    setInput("");
    setTyping(true);

    timeoutRef.current = setTimeout(() => {
      pushMessage("assistant", buildAdvice(numeric));
      setTyping(false);
      timeoutRef.current = null;
    }, 1500);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AI Financial Advisor" : "Open AI Financial Advisor"}
        aria-expanded={open}
        className="group fixed bottom-6 right-6 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 text-[#04140d] shadow-[0_0_24px_rgba(16,185,129,0.5)] transition-all hover:scale-105 active:scale-95"
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <Sparkles className="h-6 w-6 transition-transform group-hover:rotate-12" />
        )}
        {!open && (
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-emerald-500/30" />
        )}
      </button>

      {open && (
        <div className="fixed bottom-24 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121212] shadow-2xl sm:right-6">
          <div className="flex items-center gap-3 border-b border-white/10 bg-[#181818] px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
              <Bot className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                AI Financial Advisor
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Online
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex max-h-[55vh] min-h-[260px] flex-col gap-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex items-end gap-2",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                )}
                <div
                  className={cn(
                    "max-w-[80%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    message.role === "user"
                      ? "rounded-br-sm bg-gradient-to-br from-emerald-500 to-cyan-500 font-medium text-[#04140d]"
                      : "rounded-bl-sm border border-white/10 bg-white/[0.05] text-gray-100"
                  )}
                >
                  {message.text}
                </div>
                {message.role === "user" && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-300">
                    <User className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            ))}

            {typing && (
              <div className="flex items-end gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                  <Bot className="h-3.5 w-3.5" />
                </span>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.05] px-3.5 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400" />
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/10 bg-white/[0.02] px-3 py-3"
          >
            <input
              type="text"
              inputMode="numeric"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter monthly income, e.g. 500000"
              disabled={typing}
              aria-label="Monthly income"
              className="h-10 w-full rounded-xl border border-white/10 bg-black/50 px-3 text-sm text-white placeholder:text-gray-500 focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={typing || !input.trim()}
              aria-label="Send"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-[#04140d] transition-all hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
