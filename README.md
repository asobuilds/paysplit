# PaySplit

**Your salary, on autopilot.**

PaySplit is a premium fintech application that automatically routes every incoming salary into the places that matter — savings goals, investments, family transfers, and bills — based on user-defined rules. Instead of manually splitting your paycheck each month, you define the destiny of every naira once, and PaySplit executes it atomically every payday.

Every split is calculated in **kobo (integers)**, recorded, and reconcilable. No floats, no rounding drift, no surprises.

> **Status:** MVP — built in 6 days.

---

## Table of Contents

- [Why PaySplit](#why-paysplit)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Design Philosophy](#design-philosophy)
- [Security & Financial Integrity](#security--financial-integrity)
- [Available Scripts](#available-scripts)
- [Agentic Development](#agentic-development)
- [License](#license)

---

## Why PaySplit

Most people don't fail to earn — they fail to allocate. PaySplit turns salary day from a scramble of ad-hoc transfers into a repeatable, automated system:

- **Rules, not willpower.** Percentage, fixed, or hybrid rules decide where money goes.
- **Built for Nigeria.** Naira-first, kobo-accurate, with Paystack-ready transfer flows.
- **Auditable by design.** Every pay cycle and split is persisted and inspectable.
- **Beautiful enough to trust.** A calm, premium interface for a stressful money task.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 — App Router, Server Components, Route Handlers |
| **Language** | TypeScript (strict) |
| **Styling** | Tailwind CSS v4 + `tw-animate-css` |
| **Animation** | Framer Motion |
| **Database** | PostgreSQL (Aiven) |
| **ORM** | Prisma 7 (standard client singleton) |
| **Auth** | Stateless JWT via `jose`, stored in an HttpOnly cookie |
| **Payments** | Paystack (sandbox) |
| **Testing** | Vitest |

---

## Features

- **Split rule engine** — Pure, deterministic, 100% test-covered calculation in `src/lib/split-engine.ts`.
- **Pay cycles** — Trigger a salary split, execute rules in priority order, record every split.
- **Savings goals** — Set targets, contribute over time, track progress and deadlines.
- **Rule management** — Create, view, edit, soft-delete rules with per-user scoping.
- **Savings management** — Create, view, edit, delete goals, and contribute.
- **Premium dashboard** — Scoped background imagery, glassmorphism cards, and narrative copy.
- **Session auth** — Login, register, logout with signed JWTs and route-level guards.

---

## Folder Structure

```
paysplit/
├── prisma/
│   ├── schema.prisma          # Data model (User, Rule, PayCycle, SplitRecord, Goal, Pod)
│   └── migrations/            # Prisma migrations (if used)
├── public/
│   └── images/                # Hero/background imagery (desk-calculator, naira-notes, ...)
├── src/
│   ├── app/
│   │   ├── (marketing)/       # Public marketing pages (landing, learn-more)
│   │   ├── (auth)/            # login, signup, verify-email
│   │   ├── (dashboard)/       # Authenticated shell + pages
│   │   │   ├── layout.tsx     # Navbar, footer, page frame
│   │   │   ├── dashboard/     # Overview + stats + simulate cycle
│   │   │   ├── rules/         # Rule list, [id] detail, [id]/edit
│   │   │   ├── savings/       # Goal list, [id] detail
│   │   │   └── settings/
│   │   ├── api/
│   │   │   ├── auth/          # register, login, logout
│   │   │   ├── rules/         # GET/POST + [id] GET/PATCH/DELETE
│   │   │   ├── savings/       # [id] GET/PATCH/DELETE (maps to Goal model)
│   │   │   ├── goals/         # goal CRUD + [id]/contribute
│   │   │   └── paycycle/      # trigger + listing
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                # Radix-based primitives (button, dialog, input, ...)
│   │   ├── motion/            # Reveal, Stagger (Framer Motion)
│   │   ├── marketing/
│   │   └── *.tsx              # Feature components (modals, menus, forms, tables)
│   └── lib/
│       ├── auth.ts            # hashPassword, createSession, getSession, deleteSession
│       ├── prisma.ts          # Prisma client singleton
│       ├── paystack.ts        # Paystack service
│       ├── split-engine.ts    # Pure split calculation engine
│       └── utils.ts           # cn() and helpers
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- A PostgreSQL database (Aiven or any Postgres-compatible host)
- Paystack sandbox keys (optional for rule/savings flows)

### Installation

```bash
git clone https://github.com/your-username/paysplit.git
cd paysplit
npm install
```

### Configure environment

```bash
cp .env.example .env
# edit .env with your DATABASE_URL, JWT_SECRET, and Paystack keys
```

### Set up the database

```bash
npm run db:generate     # generate the Prisma client
npm run db:push         # push the schema to your database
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
| `DATABASE_URL` | Yes | PostgreSQL connection string. For managed hosts requiring TLS, add `?sslmode=require` (or your provider's recommended mode). |
| `JWT_SECRET` | Yes | Secret used to sign/verify session JWTs. Use a long random value in production. |
| `PAYSTACK_SECRET_KEY` | Optional | Paystack secret key (sandbox) for transfers. |
| `PAYSTACK_PUBLIC_KEY` | Optional | Paystack public key (sandbox). |
| `NEXT_PUBLIC_APP_URL` | Yes | Public base URL (e.g. `http://localhost:3000`), used for server-side fetches. |

`.env.example`:

```bash
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
JWT_SECRET="replace-with-a-long-random-secret"
PAYSTACK_SECRET_KEY="sk_test_..."
PAYSTACK_PUBLIC_KEY="pk_test_..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## Database

PaySplit uses **Prisma 7** over **PostgreSQL**. The client is exported as a standard singleton from `src/lib/prisma.ts`:

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

Core models (`prisma/schema.prisma`):

- **User** — account + relations to rules, pay cycles, goals, pods.
- **Rule** — split instruction (`PERCENTAGE` | `FIXED` | `HYBRID`), destination, priority, `active` flag.
- **PayCycle** — a salary event (`PENDING` → `COMPLETED`/`FAILED`) with a gross amount in kobo.
- **SplitRecord** — per-destination split outcome, linked to a rule and pay cycle.
- **Goal** — savings target with `targetAmount` / `currentAmount` in kobo.
- **Pod** — optional locked savings grouping.

All money fields are `Int` in **kobo**.

---

## Design Philosophy

PaySplit is designed to feel like a premium fintech product, not a CRUD dashboard.

- **Premium aesthetic.** Deep near-black surfaces (`#09090b`, `#111115`), emerald/cyan accents, generous spacing, and restrained borders.
- **Glassmorphism.** Hero copy sits on translucent, blurred panels (`bg-black/40 backdrop-blur-md border border-white/10 rounded-3xl`) so text stays readable over photography.
- **Seamless gradient image fades.** Background imagery is scoped to each hero, then blended into the page with tall gradient overlays (`bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent`) — never a hard cut.
- **Narrative copywriting.** Headlines like *"Architect Your Cashflow"* and *"Fuel Your Ambition"* frame the product around intent, not features.
- **Motion with purpose.** Framer Motion reveals and staggers guide the eye; hover lift + soft emerald glow signal interactivity.
- **Layout rhythm.** Scoped image heroes → gradient fade → solid dark content sections → distinct layered footer.



## UI/UX

Hero sections use scoped background images with a compact `h-24` gradient fade (`from-[#09090b] to-transparent`) to maximize image visibility while maintaining a seamless transition into the dark grid below. Glassmorphism cards use `bg-black/20` overlays so the photography remains vibrant. Page wrappers retain `pb-32` to prevent clipping when scrolled, and card grids pull up with minimal top padding (`pt-4`) so the first card is visible immediately on load.

---

## Security & Financial Integrity

- **Kobo everywhere.** All monetary math uses integer kobo. Never floats.
- **Atomic splits.** Pay cycle execution uses Prisma `$transaction`.
- **Pure engine.** `src/lib/split-engine.ts` is a pure function with full test coverage.
- **Session auth.** JWTs signed with `jose` (HS256) and stored in an HttpOnly cookie named `paysplit_session`. `getSession()` verifies on every protected server route.
- **User scoping.** Every rule/goal query is filtered by `userId`; users can only read or mutate their own data.
- **Webhook safety.** Paystack webhooks must validate signatures before acting.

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

## Agentic Development

PaySplit was built with **OpenCode** using an agent-swarm workflow:

- **Director** — the human (Asobuild) makes final architectural and deployment decisions.
- **Build Agent** — writes code; keeps functions small, modular, and well-typed.
- **Review Agent** — reviews financial logic and security-critical changes.
- **Write Agent** — maintains documentation after milestones.

See [`AGENT.md`](./AGENT.md) for the strict rules future AI agents must follow, and `AGENTS.md` for the original swarm directives.

---

## License

MIT License. Built with care for Nigerian salary earners.
