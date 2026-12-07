# PaySplit Agent Directives

## Project Context
PaySplit is a fintech app that routes incoming salary into multiple destinations based on user-defined rules. 
We are building an MVP in 6 days using Next.js (App Router), TypeScript, Tailwind, Prisma, and Supabase (PostgreSQL).

## Architecture Rules
1. **Financial Integrity**: All monetary calculations must be in Kobo (integer). Never use floats for money.
2. **Transaction Safety**: Split execution must be atomic. Use Prisma `$transaction` where appropriate.
3. **Pure Functions**: The split calculation engine must be a pure function with 100% test coverage.
4. **Security**: API routes must validate sessions. Paystack webhooks must validate signatures.

## Agent Swarm Guidelines
- **Director**: The human user (Asobuild) makes all final architectural and deployment decisions.
- **Build Agent**: Writes code. Keep functions small, modular, and well-typed.
- **Review Agent**: Invoke `@review` before committing major features (e.g., the split engine, Paystack API integration) to catch financial logic bugs.
- **Write Agent**: Updates README.md and documentation after major milestones.

## Current Architecture Status
- `src/lib/split-engine.ts`: Pure function for salary splitting with 100% test coverage.
- `src/lib/paystack.ts`: Service for Paystack API integration.
- `src/app/api/rules/`: CRUD endpoints for managing split rules.
- `src/app/api/paycycle/`: Endpoints for triggering and viewing pay cycles.

## Tech Stack & Commands
- Run dev server: `npm run dev`
- Run tests: `npm run test`
- Format Prisma: `npx prisma format`
- Generate Prisma client: `npx prisma generate`
