# PaySplit Agent Directives

## Project Context
PaySplit is a fintech app that routes incoming salary into multiple destinations based on user-defined rules. 
We are building an MVP in 6 days using Next.js (App Router), TypeScript, Tailwind, Prisma, and Supabase (PostgreSQL).

## Architecture Rules
1. **Financial Integrity**: All monetary calculations must be in Kobo (integer). Never use floats for money.
2. **Transaction Safety**: Split execution must be atomic. Use Prisma `$transaction` where appropriate.
3. **Pure Functions**: The split calculation engine must be a pure function with 100% test coverage.
4. **Security**: API routes must validate sessions. HePaid webhooks must validate signatures.

## Agent Swarm Guidelines
- **Director**: The human user (Asobuild) makes all final architectural and deployment decisions.
- **Build Agent**: Writes code. Keep functions small, modular, and well-typed.
- **Review Agent**: Invoke `@review` before committing major features (e.g., the split engine, HePaid API integration) to catch financial logic bugs.
- **Write Agent**: Updates README.md and documentation after major milestones.

## Current Architecture Status
- `src/lib/split-engine.ts`: Pure function for salary splitting with 100% test coverage.
- `src/lib/hepaid.ts`: Service for HePaid payment integration.
- `src/lib/bytid.ts`: Bytid BVN verification (KYC).
- `src/lib/email.ts`: ZeptoMail transactional receipts.
- `src/app/api/rules/`: CRUD endpoints for managing split rules.
- `src/app/api/paycycle/`: Endpoints for triggering and viewing pay cycles.

## Tech Stack & Commands
- Run dev server: `npm run dev`
- Run tests: `npm run test`
- Format Prisma: `npx prisma format`
- Generate Prisma client: `npx prisma generate`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
