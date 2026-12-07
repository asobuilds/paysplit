# PaySplit

Automated salary routing for the Nigerian salary earner.

## Overview
PaySplit allows users to define rules to automatically split their incoming salary into savings, transfers to other people, and fixed amounts. The system executes these splits every pay cycle and records the transaction history.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Supabase) + Prisma ORM
- **Styling**: Tailwind CSS
- **Payments**: Paystack (Sandbox)

## Local Setup
1. Clone the repository: `git clone https://github.com/your-username/paysplit.git`
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in your Supabase and Paystack credentials.
4. Generate Prisma client: `npx prisma generate`
5. Push the database schema: `npx prisma db push`
6. Run the development server: `npm run dev`
7. Open [http://localhost:3000](http://localhost:3000)

## Approach
The core of PaySplit is the rule engine. It processes percentage-based and fixed-amount rules in priority order. All financial amounts are stored in Kobo (integer) to prevent floating-point precision errors. 

## Agentic Development
This project is built using OpenCode and an agent swarm approach. See `AGENTS.md` for architectural rules and agent directives.
