# AGENT.md — PaySplit Agent Rules

This file is the contract for **future AI agents** working on PaySplit. Read it before touching code. When in doubt, prefer the smallest, most typed, most reversible change.

---

## 1. Next.js 16 Async APIs

This project uses **Next.js 16** (App Router). The request APIs are asynchronous:

```ts
import { cookies, headers } from "next/headers";

const cookieStore = await cookies();
const headerList = await headers();
```

- **Always `await cookies()` and `await headers()`.** A missing `await` is a bug.
- Dynamic route params are asynchronous too:

```ts
type RouteContext = { params: Promise<{ id: string }> };
const { id } = await params;
```

- Route handlers that read cookies/sessions/live data must declare:

```ts
export const dynamic = "force-dynamic";
```

---

## 2. Data Fetching: Server Components + Prisma, Never Internal fetch()

- **Fetch data in Server Components by calling Prisma directly.** Do not route server rendering through your own HTTP API.
- **NEVER use server-side `fetch()` to internal API routes** (`/api/...`). It breaks on Vercel (no ambient cookies, deployment-origin assumptions, extra round-trips) and is an anti-pattern.
- Writes and mutations belong in Route Handlers under `src/app/api/*`; Server Components should query Prisma for reads.
- Every query must be scoped by `userId` (`where: { id, userId }`) so users cannot read or mutate another user's data.
- Read the session with `getSession()` and `redirect("/login")` when absent in server pages; return `401` from API routes.

---

## 3. Serialization: Server → Client

Prisma returns non-plain values (e.g. `Date`, `Decimal`, `BigInt`). When passing data from a Server Component to a Client Component:

- **Always serialize with `JSON.parse(JSON.stringify(data))`** (or an equivalent explicit mapping that converts every non-plain value) before it crosses the boundary.
- **Always use `JSON.parse(JSON.stringify())` when passing Prisma objects to Client Components.**
- Never pass raw Prisma objects or `Date` instances into `"use client"` components.
- Keep serialized shapes stable and typed in the receiving component's props.

---

## 4. Prisma Singleton

Use a single shared Prisma client exported from `src/lib/prisma.ts`.

```ts
import { prisma } from "@/lib/prisma";
```

- **Never instantiate `new PrismaClient()` anywhere else.**
- Retain the global-singleton pattern so hot reloads and serverless invocations reuse the connection instead of exhausting the pool.
- Configure TLS/connection limits through the `DATABASE_URL` (see §6), not per-query.

---

## 5. Error Handling & Validation

- **Never leak raw Prisma or database errors to the client.** Map them to clean, user-safe messages.
- Validate every request body with **Zod** (`safeParse`) and return `400` with `parsed.error.issues`.
- Map known Prisma failures explicitly. For example, a foreign-key violation (`P2003`) should return a readable `409` message, not a `500`:

```ts
if (
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2003"
) {
  return NextResponse.json(
    { error: "Cannot delete because it is linked to existing records." },
    { status: 409 }
  );
}
```

- Ownership check order in handlers:
  1. Parse/validate JSON.
  2. `const session = await getSession();` → `401` if null.
  3. `const { userId } = session;`
  4. `findFirst({ where: { id, userId } })` → `404` if not found.
  5. Mutate/query and return JSON.
- Never log secrets. Avoid exposing stack traces.
- Always sanitize Prisma error logs in production to prevent PII/data leakage.

### Provider Stack (Strict Rule)

**KYC MUST use Bytid (`src/lib/bytid.ts`). Payments MUST use HePaid (`src/lib/hepaid.ts`). Email MUST use ZeptoMail (`src/lib/email.ts`).**

- Keep vendor calls behind these adapter modules; do not add a second payment, KYC, or email SDK elsewhere.
- The adapters normalize vendor responses into stable shapes so the rules engine and pay-cycle orchestration remain provider-agnostic and easy to swap.

### HePaid Sandbox Fallback (Strict Rule)

**Never bypass the HePaid sandbox fallback.** When `HEPAID_SECRET_KEY` is absent, or HePaid rejects/fails a transfer (for example an unregistered account, insufficient balance, or transfers not enabled), the system **MUST**:

1. **Simulate success** so the pay cycle and UX continue.
2. **Log the real error** for observability (status, message, transfer context).
3. **Never throw a `500` to the client** for this condition.

The fallback lives in `src/lib/hepaid.ts`. Do not "fix" this behavior by failing the request — it is intentional and required for demo reliability.

### KYC Verification (Strict Rule)

**KYC verification must use the Bytid API (`src/lib/bytid.ts`). Never mock KYC responses; use the sandbox BVN `22212345678` for testing.**

- Call `verifyBVN(bvn)` from `src/lib/bytid.ts`; do not stub or fake identity results in application code.
- Payouts are gated on `kycStatus === "VERIFIED"`; do not bypass this check.
- KYC status MUST be enforced at the API level in /api/paycycle/trigger to prevent unverified users from bypassing the UI and executing payouts.
- For tests and local development, use the Bytid sandbox BVN `22212345678`.

---

## 6. Database URL (Aiven on Vercel)

For Aiven PostgreSQL behind Vercel's serverless runtime, use:

```bash
DATABASE_URL="postgresql://user:password@host:port/dbname?sslmode=no-verify&connection_limit=1"
```

- `sslmode=no-verify` is required for the Aiven certificate chain in this setup.
- `connection_limit=1` prevents serverless connection exhaustion.
- Keep the Prisma client singleton (see §4) and avoid ad-hoc pools.

---

## 7. Financial Integrity

- **Double-entry accounting.** All financial mutations MUST write to the LedgerEntry table within a Prisma $transaction to ensure Double-Entry accounting (Debits = Credits).
- **Money is integer kobo.** Never use floats for money. Convert at the UI boundary (`value * 100`) and store integers.
- **Atomic execution.** Split execution must run inside Prisma `$transaction`.
- **Pure engine.** `src/lib/split-engine.ts` stays a pure function with 100% test coverage. Do not add I/O to it. The suite currently has **59 passing tests across 10 files** covering the rules engine, API routes, CSV export, authentication, BVN verification, ledger balancing, beneficiary deletion, the password input component, and the collapsible sidebar — keep it green (`npm run test`).
- **No overfunding.** Clamp goal contributions to `targetAmount`.
- **Cascading deletes.** Relational cleanup relies on `onDelete: Cascade` (and `SetNull` where appropriate). Do not reintroduce orphaned foreign keys.

---

## 8. Authentication

- **Session token:** a stateless JWT signed with `jose` (HS256), stored in an **HttpOnly cookie named `paysplit_session`**.
- **Source of truth:** `src/lib/auth.ts`
  - `hashPassword` / `verifyPassword` — bcryptjs.
  - `createSession(userId)` — signs `{ userId }` with a 7-day expiry and sets the cookie.
  - `getSession()` — reads and verifies the cookie; returns `{ userId } | null`.
  - `deleteSession()` — clears the cookie.
- **API route handlers:** call `await getSession()` and return `401 Unauthorized` if absent. Never trust client-supplied user IDs.
- **Server components:** use `getSession()` + `redirect("/login")`, or query Prisma directly.

---

## 9. UI/UX Conventions

Maintain the premium fintech aesthetic across every change.

- **Figma alignment.** The UI is aligned to the Talent Nation Figma. Use the left-sidebar layout and solid dark cards (`bg-[#121212]`) with the primary blue accent (`#33A7F5`).
- **Solid dark cards.** Primary content cards use `bg-[#121212] border border-white/10 rounded-2xl`. When a card sits over imagery, use `bg-[#121212]/95 backdrop-blur-sm`.
- **Background imagery.** Shared page-level wrappers keep the image at `z-0`, the overlay at `z-0`, and content at `relative z-10`. Do not lock page scroll with `h-screen` or body-level `overflow-hidden`.
- **Accent palette.** Primary blue `#33A7F5` for brand and actions; emerald, amber, and red only for semantic financial states.
- **Motion.** Reuse `Reveal` / `Stagger` from `src/components/motion/Reveal.tsx`.
- **Interactive cards.** Use an absolute overlay `<Link>` for the whole-card target and elevate nested controls (menus, forms) with `relative z-20`.
- **Responsive.** Preserve the mobile sidebar and ensure layouts work from small phones to desktop. Inputs inside dark cards should use `bg-[#09090b] border-white/10`.

---

## 10. Commands

```bash
npm run dev          # dev server (Turbopack)
npm run build        # prisma generate && next build
npm run start        # production server
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run test         # Vitest
npm run db:generate  # prisma generate
npm run db:push      # prisma db push
npm run db:format    # prisma format
```

---

## 11. Definition of Done

Before handing work back:

1. `npm run build` passes (TypeScript + routing).
2. Money is in kobo; no floats.
3. Server Components query Prisma directly — no server-side `fetch()` to internal APIs.
4. Prisma objects are serialized before crossing into Client Components.
5. New API routes use `export const dynamic = "force-dynamic"` and session checks.
6. User data is scoped by `userId`.
7. Prisma errors are mapped to clean messages; Zod validates input.
8. HePaid sandbox errors simulate success and log the real error — never a client `500`.
9. UI changes respect the card, background, and gradient conventions above.

---

## 12. Testing

- Component tests use `@testing-library/react` with `jsdom`.
- API route tests must mock `getSession` and `prisma` to avoid hitting the real database.
