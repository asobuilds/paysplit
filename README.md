# PaySplit

Automated salary routing for the Nigerian salary earner.

PaySplit is a fintech application that routes incoming salary into multiple destinations based on user-defined rules. Every pay cycle, the system automatically splits your salary into savings, transfers to other people, and fixed amounts, recording every transaction with full financial integrity.

> **Status:** MVP (built in 6 days)

---

## Table of Contents

- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Database Architecture](#database-architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Troubleshooting](#troubleshooting)
- [Agentic Development](#agentic-development)
- [License](#license)

---

## How It Works

### The Rule Engine

Users define split rules that determine how each incoming salary is distributed. Each rule specifies:

- **Destination** — savings account, transfer to another person, or fixed amount.
- **Amount type** — percentage of salary or fixed kobo amount.
- **Priority** — the order in which rules are applied.

All monetary calculations are performed in **kobo (integers)** to eliminate floating-point precision errors. The split calculation engine (`src/lib/split-engine.ts`) is a pure function with 100% test coverage, ensuring deterministic and auditable results.

### The Pay Cycle Trigger

Once rules are configured, a pay cycle can be triggered via the Paystack integration (`src/lib/paystack.ts`). The pay cycle endpoint:

1. Receives the incoming salary notification.
2. Executes the split rules atomically using Prisma `$transaction`.
3. Initiates Paystack transfers for each destination.
4. Records the transaction history for auditing.

Endpoints:
- `src/app/api/rules/` — CRUD endpoints for managing split rules.
- `src/app/api/paycycle/` — Endpoints for triggering and viewing pay cycles.

---

## Architecture

PaySplit is a modern, type-safe full-stack application built with:

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Language** | TypeScript |
| **Database** | PostgreSQL (Neon) via Prisma 7 + `@prisma/adapter-pg` |
| **Styling** | Tailwind CSS |
| **Payments** | Paystack (Sandbox) |
| **Testing** | Vitest |

### Architectural Rules

1. **Financial Integrity** — All monetary calculations are in kobo (integer). Never use floats for money.
2. **Transaction Safety** — Split execution is atomic using Prisma `$transaction`.
3. **Pure Functions** — The split calculation engine is a pure function with 100% test coverage.
4. **Security** — API routes validate sessions; Paystack webhooks validate signatures.

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Neon PostgreSQL database
- Paystack account (sandbox credentials)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/paysplit.git
cd paysplit

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Push the database schema
npx prisma db push

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your Neon and Paystack credentials:

```bash
cp .env.example .env
```

### Required Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon PostgreSQL direct connection string |
| `POOLED_DATABASE_URL` | Neon PostgreSQL pooled connection string (used by `@prisma/adapter-pg` at runtime) |
| `PAYSTACK_SECRET_KEY` | Paystack secret key (sandbox) |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key (sandbox) |
| `NEXT_PUBLIC_APP_URL` | Application URL |

---

## Database Setup

PaySplit uses **Prisma 7** over PostgreSQL hosted on **Neon**. The runtime client uses `@prisma/adapter-pg` against Neon's connection pooler to avoid exhausting direct connections.

```bash
# Generate the Prisma client from schema.prisma
npx prisma generate

# Push schema changes to the database
npx prisma db push

# (Optional) Format the Prisma schema
npx prisma format

# (Optional) Open Prisma Studio to inspect data
npx prisma studio
```

### Connection pooling at runtime

`src/lib/prisma.ts` initializes a `PrismaPg` adapter backed by `POOLED_DATABASE_URL` (falling back to `DATABASE_URL`). A `connect_timeout=15` parameter is appended to the connection string if not already present, so the Neon pooler does not leave the driver hanging on `ETIMEDOUT` during `payCycle.findMany()` or other queries.

---

## Database Architecture

PaySplit's data layer is built on **Neon PostgreSQL** accessed through **Prisma 7** with the **`@prisma/adapter-pg`** driver adapter.

### Why Prisma 7 + `@prisma/adapter-pg`?

Prisma 7 moved away from the built-in `prisma generate` client step in favor of a contract-based model (`prisma contract emit`). At runtime, the `PrismaClient` is instantiated with a `PrismaPg` adapter, which speaks the PostgreSQL wire protocol directly to Neon's connection pooler. This avoids opening one direct TCP connection per serverless/function invocation — critical on Neon where direct connections are limited and expensive.

### Connection strings

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Direct Neon connection (used for Prisma CLI migrations and introspection). Includes `sslmode=require`, `channel_binding=require`, and `connect_timeout=15`. |
| `POOLED_DATABASE_URL` | Neon pooled connection (used by `@prisma/adapter-pg` at runtime). Falls back to `DATABASE_URL` if unset. |

### Query flow

1. API route calls `prisma.payCycle.findMany(...)` (or `create`, `update`, etc.).
2. The `PrismaPg` adapter acquires a connection from the Neon pooler via `POOLED_DATABASE_URL`.
3. The query executes against PostgreSQL and the connection returns to the pool.
4. All monetary values are stored as `Int` in **kobo**; no floats are used anywhere in the data layer.

---

## Troubleshooting

### Next.js 16 Turbopack CSS warnings

When running `npm run dev` under Next.js 16 with Turbopack, you may see CSS-related warnings during compilation. These are **non-blocking** — they do not prevent the dev server from starting or the app from rendering. They typically stem from Tailwind's `@layer` / `@custom-variant` directives interacting with Turbopack's CSS processing. You can safely ignore them; the styles still apply correctly at runtime.

### Database `ETIMEDOUT` on `payCycle.findMany()`

If you see `ETIMEDOUT` errors when querying pay cycles, the pooled Neon connection is likely missing the `connect_timeout` parameter. `src/lib/prisma.ts` appends `connect_timeout=15` automatically, but ensure `POOLED_DATABASE_URL` is set in `.env` and points to the Neon **pooler** endpoint (`-pooler.`), not the direct endpoint.

---

## Agentic Development

This project was built using **OpenCode** and an **Agent Swarm architecture**:

- **Director** — The human user (Asobuild) makes all final architectural and deployment decisions.
- **Build Agent** — Writes code; keeps functions small, modular, and well-typed.
- **Review Agent** — Reviews major features (e.g., split engine, Paystack integration) for financial logic bugs.
- **Write Agent** — Updates README.md and documentation after major milestones.

See `AGENTS.md` for the full set of architectural rules and agent directives.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run test` | Run the test suite |
| `npx prisma format` | Format the Prisma schema |
| `npx prisma generate` | Generate the Prisma client |

---

## License

MIT License. Built with ❤️ for Nigerian salary earners.
