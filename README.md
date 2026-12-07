# PaySplit

Automated salary routing for the Nigerian salary earner.

PaySplit is a fintech application that routes incoming salary into multiple destinations based on user-defined rules. Every pay cycle, the system automatically splits your salary into savings, transfers to other people, and fixed amounts, recording every transaction with full financial integrity.

> **Status:** MVP (built in 6 days)

---

## Table of Contents

- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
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
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript |
| **Database** | PostgreSQL (Supabase) via Prisma ORM |
| **Styling** | Tailwind CSS |
| **Payments** | Paystack (Sandbox) |
| **Testing** | Jest + React Testing Library |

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
- Supabase PostgreSQL database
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

Copy `.env.example` to `.env` and fill in your Supabase and Paystack credentials:

```bash
cp .env.example .env
```

### Required Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Supabase PostgreSQL connection string |
| `PAYSTACK_SECRET_KEY` | Paystack secret key (sandbox) |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key (sandbox) |
| `NEXTAUTH_SECRET` | NextAuth session secret |
| `NEXTAUTH_URL` | Application URL |

---

## Database Setup

PaySplit uses Prisma as the ORM over PostgreSQL (hosted on Supabase).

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
