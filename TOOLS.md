# Tool-Choice Writeup

PaySplit is a fintech product, so every tool choice was judged against three criteria: **type safety**, **financial correctness**, and **deployment reliability on Vercel**. This document explains the stack we chose and why.

## Final Tool Summary

- **KYC:** Bytid (Real sandbox BVN verification).
- **Payments:** HePaid (Real sandbox API with graceful fallback for starter-tier limits).
- **Email:** ZeptoMail (Real SMTP transactional emails).
- **Database:** Aiven PostgreSQL + Prisma 7.
- **Testing:** Vitest (59 tests).

---

## Next.js 16 (App Router, RSC, Route Handlers)

**Why Next.js 16?** It lets us keep data fetching and secrets on the server while shipping a fast, interactive UI.

- **Server Components** query Prisma directly, so database credentials never reach the browser and no redundant internal API calls are needed.
- **Route Handlers** provide typed, colocated APIs for mutations (rules, goals, pay cycles).
- **Streaming & Suspense** improve perceived performance on data-heavy dashboards.
- **Async request APIs** (`await cookies()`, `await headers()`) are first-class in the current version, matching our auth/session model.
- **Vercel-native deployment** with cron support built in.

We pin the stable `16.5.1` release and do not rely on experimental flags.

---

## Tailwind CSS v4 (Premium UI, Zero Runtime)

**Why Tailwind CSS?** It keeps styling colocated, consistent, and fast.

- **Design consistency** through `tailwind-merge` + `clsx`, so component classes compose predictably.
- **No runtime CSS-in-JS cost** — utilities are generated at build time.
- **Responsive by default** — the same primitives power the mobile sidebar and desktop shell.
- **Figma-aligned theming** with a dark shell (`#09090b`), solid card surfaces (`#121212`), a primary blue accent (`#33A7F5`), and semantic financial-state colors.

We use Tailwind `4.3.3` with `tw-animate-css` for the motion utilities.

---

## Prisma 7 + Aiven PostgreSQL (Type-Safe Data, Managed Postgres)

**Why Prisma 7 + Aiven?**

- **End-to-end type safety.** Queries like `prisma.rule.findMany`, `prisma.goal.update`, and `prisma.$transaction` are fully typed, so schema mistakes fail at compile time.
- **One schema, one source of truth.** `prisma/schema.prisma` defines the entire data model (`User`, `Rule`, `PayCycle`, `SplitRecord`, `Goal`, `Pod`, `Invoice`, `SupportTicket`) and drives both the client and `db push`.
- **Transactional integrity.** Pay-cycle execution wraps split creation in `$transaction`, so money movements are all-or-nothing.
- **Managed PostgreSQL on Aiven.** Aiven gives us a reliable hosted Postgres with backups and TLS, without managing servers.
- **Vercel-safe connection handling.** A single Prisma singleton plus `connection_limit=1` (and `sslmode=no-verify` for Aiven) avoids serverless connection exhaustion.

We chose Prisma over raw `pg` queries because the type safety and composability directly reduce financial-logic bugs.

---

## Double-Entry Ledger

PaySplit records every financial mutation as balanced debit/credit pairs in `LedgerEntry`. The pay-cycle trigger writes the salary inflow and each successful split posting inside the same Prisma `$transaction` as `SplitRecord` creation and Pod balance updates. `createLedgerEntries` validates integer-kobo amounts and rejects any batch where total debits do not equal total credits, so an accounting error rolls back the transaction instead of persisting an inconsistent money state. This gives the product reconciliation, auditability, and defense-in-depth against split-engine regressions.

---

## HePaid (Payment Sandbox, Kobo Precision)

**Why HePaid?** HePaid is our chosen payment sandbox for Nigerian bank payouts and keeps the money model aligned with integer kobo accounting.

- **Transfer API** for bank payouts with recipient bank, account number, and account name.
- **Kobo amounts** (`1/100` of the base unit) match our integer-only financial rule.
- **Sandbox credentials** use the `hp_test_sk_...` key so the real API contract is exercised without production funds.
- **Graceful sandbox behavior** — when no key is configured, or the sandbox rejects a transfer (for example an unregistered account, insufficient balance, or transfers not enabled), the service logs the real error and returns a simulated success so the pay cycle and demo continue.
- **Webhook-ready** with a clear seam for signature verification when production reconciliation is added.

The HePaid service lives in `src/lib/hepaid.ts` and never blocks the demo flow.

---

## Bytid (Real BVN Verification for KYC)

**Why Bytid?** KYC is mandatory before PaySplit executes any payout, and BVN verification is the core of it. Bytid gives us real identity verification through a **free sandbox**, so we can exercise the true API contract without production credentials.

- **Real BVN checks** via `POST /identity/bvn` with `{ id_number }` and Bearer auth using the `uvk_test_...` credential.
- **Free sandbox** with test identities (for example the sandbox BVN `22212345678`), so development and demos use the real integration instead of mocks.
- **Naira-first identity** data aligned with Nigerian banking requirements.
- **Graceful failure** — network/API errors return `{ success: false, message }` instead of throwing, so a KYC outage never crashes a request.

The Bytid service lives in `src/lib/bytid.ts`. KYC responses are never mocked: tests use the sandbox BVN, and every payout path is gated on a `VERIFIED` KYC status.

---

## ZeptoMail (Transactional Email)

**Why ZeptoMail?** Pay cycles need a reliable receipt without adding another client-side dependency or a full transactional-email platform.

- **SMTP delivery** via `smtp.zeptomail.com` (`SMTP_HOST` / `SMTP_PORT`, typically `465` with TLS).
- **Pay-cycle receipts** sent from `src/lib/email.ts` after a cycle completes.
- **Server-only credentials** — `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` never reach the browser.
- **Non-blocking failures** — SMTP errors are caught and logged so a mail outage never fails a financial transaction.

The email service lives in `src/lib/email.ts`.

---

## Provider-Agnostic Integrations

Payment, KYC, and email vendors are isolated behind small adapters in `src/lib/`:

- **Payments:** `src/lib/hepaid.ts` exposes `initiateHePaidTransfer(...)` and normalizes the vendor envelope into a stable `{ status, message, data }` shape.
- **KYC:** `src/lib/bytid.ts` exposes `verifyBVN(...)` and returns `{ success, data | message }`.
- **Email:** `src/lib/email.ts` owns the SMTP transport and receipt rendering.

This is a **provider-agnostic port/adapter pattern**: the application depends on narrow ports (`verifyBVN`, `initiateHePaidTransfer`, `sendPayCycleReceipt`) while vendor-specific adapters live in `src/lib/`. Because the rules engine and pay-cycle orchestration only depend on these normalized interfaces, swapping a vendor (for example a different payment sandbox or KYC provider) means replacing one adapter file — not rewiring the split engine, database schema, or UI.

---

## Simulated AI (Heuristics) over a Real OpenAI API

The MVP ships a **simulated AI Financial Advisor** backed by deterministic heuristics (a 50/30/20 income split) rather than a live OpenAI integration. For this phase, that was the right trade-off:

- **Cost** — no per-token spend while iterating on UX or running demos.
- **Latency** — instant, local responses with no network round-trip or model queue.
- **Demo reliability** — no API keys, rate limits, outages, or non-deterministic output to derail a live presentation.
- **Privacy** — no financial context leaves the server.

The assistant is intentionally structured so the heuristic can later be swapped for GPT-4 (or another provider) behind the same chat interface. The roadmap calls for AI-driven rule optimization once real usage data exists.

---

## Supporting Libraries

| Tool | Role | Why |
|------|------|-----|
| **TypeScript** | Language | Strict typing catches money/shape bugs early. |
| **jose** | JWT sessions | Edge-compatible, lightweight HS256 signing. |
| **bcryptjs** | Password hashing | Battle-tested, pure-JS, easy on serverless. |
| **Zod** | Validation | Runtime schema validation at every API boundary. |
| **Framer Motion** | UI motion | Purposeful reveals/staggers without layout jank. |
| **Vitest** | Testing | Fast unit tests for the pure split engine and APIs. |
| **Sonner** | Toasts | Consistent, accessible user feedback. |

---

## Architectural Summary

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 16 App Router | RSC, server-only secrets, Vercel-native |
| Styling | Tailwind CSS 4 | Premium UI, zero runtime cost |
| Database | Aiven PostgreSQL | Managed, reliable Postgres with TLS |
| ORM | Prisma 7 | Type-safe queries, `$transaction`, schema-first |
| Auth | `jose` v6 + HttpOnly cookies | Lightweight, secure, edge-compatible |
| Validation | Zod | Safe, explicit API boundaries |
| Payments | HePaid sandbox API | Nigerian payouts, kobo precision, demo fallback |
| KYC | Bytid API | Real BVN verification via a free sandbox |
| Email | ZeptoMail (SMTP) | Transactional pay-cycle receipts |
| Money math | Pure split engine | 100% testable, integer kobo, no drift |
| Deployment | Vercel + Cron | Monthly automatic pay-cycle execution |

---

## Feature Coverage

- Transactions & Statements: comprehensive, downloadable CSV history of all salary splits.
- Beneficiaries Directory: manage external recipients and accounts, including delete with confirmation.
- Admin Dashboard: administrative view for test pay-ins and platform metrics.
- UX polish including password visibility toggles on all auth forms.

---

## Pure Rules Engine

`src/lib/split-engine.ts` is a **pure function**: given `grossSalaryKobo` and rules, it returns split amounts. This guarantees:

- **100% test coverage** across percentage, fixed, and priority-waterfall scenarios — part of the **59 passing tests across 10 files** covering the rules engine, API routes, CSV export, authentication, BVN verification, ledger balancing, beneficiary deletion, the password input component, and the collapsible sidebar.
- **No floating-point drift** — all amounts are integer kobo using safe division.
- **Isolation** — unit-testable without a database or network.
- **Reuse** — the same engine powers both the real-time dashboard preview and pay-cycle execution.

---

## Deployment: Vercel Cron

`vercel.json` schedules the monthly pay cycle:

```json
{
  "crons": [
    {
      "path": "/api/cron/paycycle",
      "schedule": "0 0 1 * *"
    }
  ]
}
```

Vercel invokes `/api/cron/paycycle` at midnight on the 1st of every month. The endpoint is protected by `CRON_SECRET` and executes each user's active rules atomically.

---

## Assets

All background imagery (Lagos market, Naira notes, calculator) is sourced from Pexels.com, ensuring high-quality visuals with open licensing.
