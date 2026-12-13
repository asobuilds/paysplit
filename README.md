# PaySplit

**Live URL:** https://paysplit-asobuilds.vercel.app

**Demo Video:** https://www.loom.com/share/14cc28a919874943ac5dd9498d6aa1c2

**API Documentation (Swagger):** https://paysplit-asobuilds.vercel.app/api-docs

**Your salary, on autopilot.**

PaySplit is a premium fintech application that automatically routes every incoming salary into the places that matter — savings goals, investments, family transfers, and bills — based on user-defined rules. Instead of manually splitting your paycheck each month, you define the destiny of every naira once and PaySplit executes it atomically every payday.

Every split is calculated in **kobo (integers)**, recorded, and reconcilable. No floats, no rounding drift, no surprises.

> **Status:** Feature-complete MVP — built in 6 days for submission.

---

## Table of Contents

- [Why PaySplit](#why-paysplit)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Deploying to Vercel](#deploying-to-vercel)
- [Design Philosophy](#design-philosophy)
- [Security & Financial Integrity](#security--financial-integrity)
- [Testing](#testing)
- [Available Scripts](#available-scripts)
- [Roadmap & Future Features](#roadmap--future-features)
- [Competitive Landscape & Product Vision](#competitive-landscape--product-vision)
- [Agentic Workflow](#agentic-workflow)
- [Assets & Attributions](#assets--attributions)
- [License](#license)

---

## Why PaySplit

Most people don't fail to earn — they fail to allocate. PaySplit turns salary day from a scramble of ad-hoc transfers into a repeatable, automated system:

- **Rules, not willpower.** Percentage and fixed rules decide where money goes, in priority order.
- **Built for Nigeria.** Naira-first, kobo-accurate, with HePaid-ready transfer flows.
- **Auditable by design.** Every pay cycle and split is persisted and inspectable.
- **Beautiful enough to trust.** A calm, premium interface for a stressful money task.

---

## Features

### Authentication

- **JWT authentication** with stateless sessions signed via `jose` (HS256).
- **HttpOnly cookies** (`paysplit_session`) — tokens are never readable by client JavaScript.
- **UX polish** including password visibility toggles on all auth forms.
- Registration, login, logout, email verification, and forgot-password flows.
- Route-level guards: protected server pages redirect to `/login`; API routes return `401`.

### Rules Engine

- **Percentage rules** (e.g. "20% to savings") and **fixed rules** (e.g. "₦50,000 to family").
- Hybrid-ready `RuleType` enum (`PERCENTAGE`, `FIXED`, `HYBRID`).
- Priority ordering so higher-priority destinations are funded first.
- **Active/inactive toggles** to pause a rule without deleting it.
- Full CRUD: create, view, edit, and delete rules — all scoped to the signed-in user.

### Beneficiaries

- **Beneficiaries Directory:** Manage external recipients and accounts.
- Full CRUD for Beneficiaries including delete functionality with confirmation.
- Delete actions are user-scoped and backed by a session-guarded API route.

### Admin Dashboard

- **Admin Dashboard:** Administrative view for test pay-ins and platform metrics.
- Admin-only access with per-user KYC status and total routed amounts.

### Figma-Aligned UI

- **Figma-aligned UI** built around the Talent Nation design: collapsible left sidebar, solid dark cards, a primary blue accent, and shared premium background imagery.
- Responsive dashboard shell with a slide-in mobile navigation drawer.

### Invoices

- **Invoices:** A user-scoped invoice ledger with status filters, semantic status colors, due dates, and Naira-formatted amounts.

### Support Ticket System

- **Support Ticket System:** Help center with a support form, FAQ accordion, and quick links.
- Support tickets persist to the database and return a ticket ID.
- Live Chat opens the in-app AI assistant.

### Ledger & API

- **True Double-Entry Ledger:** Mathematically balanced Debits and Credits for every transaction.
- **OpenAPI / Swagger Documentation.** Interactive API reference at `/api-docs`, generated from `public/openapi.json`.

### Real-Time Split Preview

- **Instant split math** on the dashboard as you type a salary amount — no submit required.
- Renders each destination, amount, and rule type as the calculation updates.
- Powered by the same **pure split engine** used for real pay-cycle execution.

### Pay Cycle Execution

- Trigger a salary split from the dashboard or automatically via **Vercel Cron**.
- Rules execute in priority order inside a Prisma `$transaction` for atomicity.
- **KYC is mandatory before executing payouts** — the Execute Pay Cycle action is disabled and the pay cycle is blocked until the user's `kycStatus` is `VERIFIED`.
- **HePaid transfers** with a graceful sandbox fallback, so demos and local development always work.
- Every cycle and split outcome is recorded for history and reconciliation.
- An **email receipt** (ZeptoMail) is sent after each pay cycle.

### KYC Verification (Bytid)

- **Real BVN verification** through the **Bytid** API (`src/lib/bytid.ts`) using a **free sandbox**.
- Users start as `UNVERIFIED`; payouts are gated on `VERIFIED`.
- The dashboard shows a prominent warning banner with a **Verify Now** action until KYC is complete.
- Sandbox testing uses the BVN `22212345678`.

### Savings Goals

- Create goals with a target amount (kobo) and target date.
- Contribute toward a goal over time with progress tracking and a live progress bar.
- **No overfunding** — contributions are clamped to the target amount.
- Full CRUD: create, view, edit, delete, and contribute.
- A transfer reference is returned for each contribution.

### Dashboard & Analytics

- Overview stats: total cycles, total routed, and active rules.
- **Cashflow Analytics** — an interactive area chart (Recharts) plotting historical routed amounts from live Prisma data, with a custom Naira tooltip and a graceful empty state.
- **History table** of every pay cycle with per-split breakdowns.
- **CSV export** of pay-cycle history for offline analysis and reporting.

### Transactions & Statements

- **Transactions & Statements:** Comprehensive, downloadable CSV history of all salary splits.
- A unified ledger of salary inflows and beneficiary transfers with debit/credit totals and statuses.

### Simulated AI Financial Advisor

- An in-app chat assistant that asks for an estimated monthly income and recommends a **50/30/20** split across needs, wants, and savings.
- Generates concrete Fixed/Percentage rule suggestions users can act on immediately.
- Runs on deterministic **heuristics** for this MVP, so advice is instant, free, and always available during a demo.

### "Me" Hub

- **Profile picture upload** with client-side resizing and persistence.
- Profile name updates and password changes.
- **Referral funnel** — copy a personalized signup link to invite friends.
- Read-only views of active rules and savings goals.

### Responsive Design

- **Mobile sidebar navigation** with overlay, slide-in drawer, and body-safe layout.
- Seamless, premium UI across mobile, tablet, and desktop.
- Scoped background imagery, glassmorphism panels, and solid charcoal cards.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16.5.1 — App Router, Server Components, Route Handlers |
| **Language** | TypeScript (strict) |
| **Styling** | Tailwind CSS v4.3.3 + `tw-animate-css` |
| **Animation** | Framer Motion |
| **Database** | PostgreSQL on Aiven |
| **ORM** | Prisma 7.10.1 |
| **Auth** | Stateless JWT via `jose`, stored in an HttpOnly cookie |
| **Validation** | Zod |
| **Payments** | HePaid (sandbox + graceful fallback) |
| **KYC** | Bytid (real BVN verification, free sandbox) |
| **Email** | ZeptoMail (SMTP) |
| **Testing** | Vitest |
| **Deployment** | Vercel (+ Vercel Cron) |

---

## Architecture

- **Server Components** fetch data directly from Prisma and render on the server.
- **Route Handlers** under `src/app/api/*` handle mutations and JSON responses.
- **Pure split engine** (`src/lib/split-engine.ts`) has no I/O and is 100% unit-tested.
- **Prisma singleton** (`src/lib/prisma.ts`) prevents connection exhaustion across serverless invocations.
- **Atomic execution** — pay-cycle writes run inside Prisma `$transaction`.

> For strict rules future AI agents must follow, see [`AGENT.md`](./AGENT.md). For tool rationale, see [`TOOLS.md`](./TOOLS.md).

### Handling Real-World API Constraints (HePaid)

PaySplit talks to the **real HePaid sandbox API** when `HEPAID_SECRET_KEY` (`hp_test_sk_...`) is configured. Sandbox environments can reject transfers for reasons such as unregistered destination accounts, insufficient balance, or transfers not being enabled on the product.

A naive integration would fail the entire pay cycle and surface a `500` to the user. Instead, PaySplit handles this constraint gracefully:

1. The HePaid service detects a rejected or failed sandbox request.
2. It **logs the real error** for observability (status, message, transfer context).
3. It returns a **simulated success** result with a `mock_transfer_*` reference.
4. The pay cycle continues, splits are recorded, and the UX flows exactly as it would in production.

This keeps demos reliable and local development unblocked, while preserving a clear upgrade path: with production credentials, the same code path executes **real** transfers with no UI changes. The provider-agnostic adapter in `src/lib/hepaid.ts` keeps this behavior isolated from the rules engine and pay-cycle orchestration.

---

## Folder Structure

```
paysplit/
├── prisma/
│   └── schema.prisma          # User, Rule, PayCycle, SplitRecord, Goal, Pod
├── public/
│   └── images/                # Scoped hero/background imagery
├── src/
│   ├── app/
│   │   ├── (marketing)/       # Landing page, learn-more
│   │   ├── (auth)/            # Login, signup, verify-email, forgot-password
│   │   ├── (dashboard)/       # Authenticated shell
│   │   │   ├── dashboard/     # Stats, preview, history, simulate cycle
│   │   │   ├── rules/         # Rule list, detail, edit
│   │   │   ├── savings/       # Goal list, detail, edit
│   │   │   ├── me/            # Profile, referral, security, read-only views
│   │   │   └── settings/
│   │   ├── api/
│   │   │   ├── auth/          # register, login, logout
│   │   │   ├── rules/         # GET/POST + [id] GET/PATCH/DELETE
│   │   │   ├── savings/       # [id] GET/PATCH/DELETE (maps to Goal)
│   │   │   ├── goals/         # CRUD + [id]/contribute
│   │   │   ├── paycycle/      # trigger + listing
│   │   │   ├── cron/          # scheduled payroll execution
│   │   │   └── user/          # profile + password updates
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                # Radix-based primitives
│   │   ├── motion/            # Reveal, Stagger
│   │   ├── marketing/
│   │   └── *.tsx              # Feature components
│   └── lib/
│       ├── auth.ts            # Session + password helpers
│       ├── prisma.ts          # Prisma singleton
│       ├── hepaid.ts          # HePaid transfer service + sandbox fallback
│       ├── bytid.ts           # Bytid BVN verification (KYC)
│       ├── email.ts           # ZeptoMail receipt emails
│       ├── split-engine.ts    # Pure split calculation
│       └── export-csv.ts      # CSV export helper
├── .env.example
├── next.config.ts
├── package.json
├── tsconfig.json
└── vercel.json                # Cron schedule
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- A PostgreSQL database (Aiven or any Postgres-compatible host)
- HePaid credentials (optional — the app falls back to simulated transfers)
- Bytid API key (required for real BVN verification; a free sandbox is available)
- ZeptoMail SMTP credentials (optional — receipts are skipped or logged on failure)

### Installation

```bash
git clone https://github.com/asobuilds/paysplit.git
cd paysplit
npm install
```

### Configure environment

```bash
cp .env.example .env
# edit .env with your DATABASE_URL, JWT_SECRET, HePaid keys,
# Bytid credentials, and ZeptoMail SMTP settings
```

### Set up the database

```bash
npx prisma generate     # generate the Prisma client
npx prisma db push      # push the schema to your database
```

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string. For Aiven on Vercel, use `?sslmode=no-verify&connection_limit=1`. |
| `JWT_SECRET` | Yes | Secret used to sign/verify session JWTs. Use a long random value in production. |
| `HEPAID_SECRET_KEY` | Optional | HePaid sandbox secret key (`hp_test_sk_...`). When absent, transfers are simulated. |
| `BYTID_API_KEY` | Yes (for KYC) | Bytid API key for BVN verification. |
| `BYTID_BASE_URL` | Optional | Bytid base URL (defaults to `https://api.bytid.com`). |
| `SMTP_HOST` | Optional | ZeptoMail SMTP host (`smtp.zeptomail.com`). |
| `SMTP_PORT` | Optional | ZeptoMail SMTP port (`465`). |
| `SMTP_USER` | Optional | SMTP username (`emailapikey`). |
| `SMTP_PASS` | Optional | ZeptoMail SMTP password/token. |
| `SMTP_FROM` | Optional | From address for receipt emails. |
| `NEXT_PUBLIC_APP_URL` | Yes | Public base URL (e.g. `http://localhost:3000`). |
| `CRON_SECRET` | Optional | Shared secret required by the pay-cycle cron endpoint. |

`.env.example`:

```bash
# PostgreSQL connection string (Aiven)
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=no-verify&connection_limit=1"

# Auth
JWT_SECRET="replace-with-a-long-random-secret"

# HePaid (payment sandbox)
HEPAID_SECRET_KEY="hp_test_sk_..."

# Bytid (BVN verification / KYC)
BYTID_API_KEY="uvk_test_..."
BYTID_BASE_URL="https://api.bytid.com"

# ZeptoMail (SMTP)
SMTP_HOST="smtp.zeptomail.com"
SMTP_PORT="465"
SMTP_USER="emailapikey"
SMTP_PASS="..."
SMTP_FROM="no-reply@example.com"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Cron (production)
CRON_SECRET="replace-with-a-long-random-secret"
```

---

## Database

PaySplit uses **Prisma 7** over **PostgreSQL** (Aiven). The client is exported as a singleton from `src/lib/prisma.ts` to avoid connection exhaustion in serverless environments.

Core models (`prisma/schema.prisma`):

- **User** — account + relations to rules, pay cycles, goals, and pods.
- **Rule** — split instruction (`PERCENTAGE` | `FIXED` | `HYBRID`), destination, priority, `active` flag.
- **PayCycle** — a salary event (`PENDING` → `COMPLETED`/`FAILED`) with a gross amount in kobo.
- **SplitRecord** — per-destination split outcome, linked to a rule and pay cycle. Deletes cascade from rules and pay cycles.
- **Goal** — savings target with `targetAmount` / `currentAmount` in kobo.
- **Pod** — optional locked savings grouping.

All money fields are `Int` in **kobo**. Relational deletes use `onDelete: Cascade` (and `SetNull` for `Rule → Pod`) to keep referential integrity without 500s.

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the project into Vercel.
3. Add the environment variables above in **Project → Settings → Environment Variables**.
4. Set `DATABASE_URL` to your Aiven connection string with `?sslmode=no-verify&connection_limit=1`.
5. Deploy. Vercel runs `npm run build` (which includes `prisma generate`).
6. `vercel.json` registers the monthly pay-cycle cron at `/api/cron/paycycle`. Set `CRON_SECRET` and pass it via the `x-cron-secret` header.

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

---

## Design Philosophy

PaySplit is designed to feel like a premium fintech product, not a CRUD dashboard.

- **Premium aesthetic.** Deep near-black surfaces (`#09090b`, `#111115`, `#121215`), emerald/cyan accents, generous spacing, and restrained borders.
- **Solid charcoal cards.** Primary content cards use `bg-[#121215] border border-white/10 shadow-2xl rounded-2xl` for a readable, premium look.
- **Glassmorphism with intent.** Hero copy sits on translucent, blurred panels over photography; content cards stay solid.
- **Scoped background imagery.** Each hero owns its image, blended into the page with tall gradient overlays — never a hard cut.
- **Narrative copywriting.** Headlines like *"Architect Your Cashflow"* and *"Fuel Your Ambition"* frame the product around intent, not features.
- **Motion with purpose.** Framer Motion reveals and staggers guide the eye; hover lift and soft emerald glow signal interactivity.

---

## Security & Financial Integrity

- **Kobo everywhere.** All monetary math uses integer kobo. Never floats.
- **Atomic splits.** Pay-cycle execution uses Prisma `$transaction`.
- **Pure engine.** `src/lib/split-engine.ts` is a pure function with full test coverage.
- **Session auth.** JWTs signed with `jose` (HS256) and stored in an HttpOnly cookie named `paysplit_session`. `getSession()` verifies on every protected server route.
- **User scoping.** Every rule/goal query is filtered by `userId`; users can only read or mutate their own data.
- **Webhook safety.** HePaid webhooks must validate signatures before acting.
- **KYC gating.** Payouts require `kycStatus === "VERIFIED"`; BVN checks go through Bytid (`src/lib/bytid.ts`) and are never mocked.
- **Graceful failures.** Prisma errors are mapped to clean client messages; raw database errors never leak.

---

## Testing

The suite runs with **Vitest** (`npm run test`): **59 passing Vitest tests covering the rules engine, API routes, KYC integration, ledger balancing, and UI components** across 10 files:

| Suite | File | Tests |
|-------|------|------:|
| **Rules Engine** | `src/lib/split-engine.test.ts` | 10 |
| **Goals API** | `src/app/api/goals/route.test.ts` | 9 |
| **Rules API** | `src/app/api/rules/route.test.ts` | 9 |
| **CSV Export** | `src/lib/export-csv.test.ts` | 8 |
| **Auth/JWT** | `src/lib/auth.test.ts` | 7 |
| **Bytid KYC** | `src/lib/bytid.test.ts` | 4 |
| **Beneficiaries API** | `src/app/api/beneficiaries/[id]/route.test.ts` | 4 |
| **PasswordInput** | `src/components/PasswordInput.test.tsx` | 3 |
| **Ledger Balancing** | `src/lib/ledger.test.ts` | 3 |
| **Sidebar** | `src/components/Sidebar.test.tsx` | 2 |
| **Total** | **10 files** | **59** |

The split engine is a pure function tested for percentage and fixed rules, priority ordering, the priority waterfall, over-budget capping, hybrid rules, and zero/negative edge cases. API tests assert session guards, Zod validation, user scoping, and Prisma error handling. Component tests use `@testing-library/react` with `jsdom`, and API route tests mock `getSession` and `prisma` so they never touch the real database. A manual QA pass is documented in [`TESTING.md`](./TESTING.md).

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Generate Prisma client and build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check without emitting |
| `npm run test` | Run the Vitest suite |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:push` | Push the Prisma schema to the database |
| `npm run db:format` | Format `schema.prisma` |

---

## Roadmap & Future Features

PaySplit is built to grow beyond the MVP. Planned expansions:

### Real HePaid Production Integration

Move from the sandbox fallback to production HePaid credentials for real third-party payouts, recipient verification, and production webhook reconciliation.

### Open Banking / Bank Account Verification

Integrate **Mono** or **Okra** for account-name lookup and automatic validation of destination account numbers and bank codes before a rule is saved, reducing failed transfers.

### Webhook Integration

Consume HePaid webhooks for **asynchronous payment confirmations**, reconciling transfer status server-side with HMAC signature verification instead of relying on synchronous responses.

### E2E Testing

Add **Playwright** or **Cypress** coverage for full browser flows — signup, rule creation, pay-cycle execution, savings contributions, and chart rendering.

### Pagination

Add **server-side pagination** (and filtering) for the history table so large pay-cycle datasets stay fast and the dashboard stays responsive.

### AI Financial Advisor

Use GPT-4 to analyze spending and routing patterns, then suggest rule optimizations — for example, nudging a user to increase savings before a recurring bill.

### Multi-Currency Support

Expand beyond NGN to support **USD, GBP, and EUR**, with per-currency balances, FX-aware routing, and localized formatting.

### Notification System

Send **email and SMS alerts** via Resend or Twilio when a pay cycle completes, a transfer fails, or a savings goal is reached.

### Mobile App

Ship a **React Native companion app** for on-the-go rule management, contribution tracking, and instant transfer notifications.

---

## Competitive Landscape & Product Vision

PaySplit competes against salary-splitting features embedded in larger banking and budgeting products. Understanding that landscape sharpens its positioning.

| Product | Approach | Gap PaySplit fills |
|---------|----------|--------------------|
| **Monzo — Salary Sorter** | Auto-splits your salary into buckets, but requires a Monzo account and runs on Monzo's closed routing logic. | PaySplit is **bank-agnostic**, works with any Nigerian salary account via HePaid, and exposes the rules engine for full user control. |
| **Qapital — Payday Divvy** | Divvies paychecks into themed goals; US-centric, card-based, and goal-driven rather than destination-driven. | PaySplit is **Nigeria-first**, routes to real bank destinations (not just savings goals), and enforces integer-kobo accuracy. |
| **Plum** | Rounds up spare change and automates small savings; not built for splitting an entire salary. | PaySplit automates **whole-payroll allocation** — the full paycheck, not the leftovers. |

**Where PaySplit stands today:** the pay cycle is triggered manually via the dashboard's *Simulate Pay Cycle* flow, backed by a **graceful HePaid sandbox fallback** that keeps demos and local development fully functional. This is a deliberate MVP boundary, not a limitation of the architecture.

**Where PaySplit is headed** (detailed in the [Roadmap](#roadmap--future-features)):

- **Direct Bank Integration.** Onboard incoming salaries automatically via **Mono, Okra, or Plaid** — no manual trigger required. The app detects the deposit and runs the rules engine on arrival.
- **True AI Modeling.** Replace the current heuristic 50/30/20 advisor with **LLM-driven, hyper-personalized rule generation** that learns from each user's real spending and routing history.
- **Virtual Accounts.** Hold routed funds in **escrow-style virtual accounts** before disbursement, adding a reconciliation and clawback layer that makes large salary splits safer.

---

## Agentic Workflow

PaySplit was built using a **Director + OpenCode** agentic workflow. The human **Director** (Asobuild) owns every architectural and deployment decision, while OpenCode agents execute focused tasks in parallel:

- **Director** — the human. Makes final architectural, product, and deployment decisions; reviews and approves all work.
- **Build Agent** — writes code; keeps functions small, modular, and well-typed.
- **Review Agent** — reviews financial logic and security-critical changes before they land.
- **Write Agent** — maintains documentation after milestones.

Strict architectural guidelines for every agent are documented in [`AGENT.md`](./AGENT.md) — covering Server/Client boundaries, the Prisma singleton, kobo-only money math, atomic transactions, and graceful payment-provider fallbacks. The original swarm directives live in [`AGENTS.md`](./AGENTS.md), and tool rationale in [`TOOLS.md`](./TOOLS.md).

---

## Assets & Attributions

The background images used across the Landing Page and Dashboard (e.g., Lagos market, Naira notes, desk calculator) are sourced from Pexels.com, a free stock photo platform.

---

## License

MIT License. Built with care for Nigerian salary earners.
