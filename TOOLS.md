# Tool-Choice Writeup

## Next.js 16 (App Router for Performance/RSC)

**Why Next.js 16?** Next.js 16 brings the full App Router stability with server components, route handlers, and middleware enhancements. The App Router enables:

- **Server Components** — reduce bundle size by moving logic and data fetching to the server; only UI reaches the client.
- **Route Handlers** — TypeScript-first API routes with `NextRequest`/`NextResponse`, replacing the deprecated `pages/` directory API conventions.
- **Streaming & Suspense** — progressive UI rendering for better perceived performance on financial dashboards.
- **Edge Runtime Compatibility** — `jose` JWT parsing works at the edge, enabling secure session cookies without a dedicated Node origin.

We remain on the `16.5.1` stable channel, which provides all production-ready features without experimental flags.

## Tailwind CSS (Rapid Premium UI)

**Why Tailwind CSS?** Tailwind provides utility-first styling that accelerates development of premium financial interfaces without custom CSS:

- **Consistent Design System** — we use `tailwind-merge` and `class-variance-authority` for reliable component composition, ensuring buttons, inputs, and modals look cohesive across pages.
- **Zero-JS Overhead** — styles are purged at build time; there is no runtime cost, critical for a fintech app where performance matters.
- **Dark Mode & Responsiveness** — built-in `dark:` variants and responsive prefixes let us craft a polished UI that adapts from mobile to desktop quickly.
- **Design Token Alignment** — our `tailwind.config.ts` extends the default palette with industry-appropriate colors (slate, emerald, amber) that match the PaySplit brand.

Tailwind version `4.3.3` ensures we have the latest bug fixes and the `container` query utility for modern layouts.

## Prisma 7 + PostgreSQL/Aiven (Type-Safe Relational Data)

**Why Prisma 7 + PostgreSQL?** Prisma gives us a type-safe query layer that eliminates SQL bugs and accelerates feature delivery:

- **Type Safety** — `prisma.rule.findMany`, `prisma.pod.update`, and `prisma.$transaction` are all fully typed in TypeScript, catching errors at compile time rather than in production.
- **Migration Safety** — Prisma Schema Language (PSL) migrations manage the Aiven PostgreSQL schema evolution (`DATABASE_URL` points to a hosted PostgreSQL instance on Aiven).
- **Raw SQL Avoidance** — we originally considered `pg` direct queries, but Prisma’s composeability and auto-completion make it the clear winner for our use case (User/Rule/Pod/SplitCycle models).
- **Single Source of Truth** — the `prisma/schema.prisma` file is the canonical data model; all queries derive from it.

Prisma 7 adds preview features like `id` type auto-deduplication and improved query performance, which we leverage for the pay-cycle routing logic.

The `jose` library (`^6.3.0`) provides JWT creation and verification that works in both Node and edge runtimes. We use it for:

- Session cookies signed with `JWT_SECRET`
- `NextAuth`-compatible authentication flows without the overhead of the full library
- Secure `Authorization: Bearer <token>` headers on API routes

`jose` is preferred over `jsonwebtoken` because of its smaller bundle size and first-class Next.js App Router support.

## Paystack (Reliable African Payment Infrastructure)

**Why Paystack?** Paystack is the leading payment processor for African markets, offering:

- **Transfer API** — initiate bank transfers and card payments via a well-documented REST API.
- **Recipient Management** — create and manage recipient codes that map to bank accounts or cards.
- **Currency & Kobo Precision** — amounts are specified in kobo (1/100 of the base currency), matching our internal financial integrity rule that all monetary calculations use integers.
- **Webhook Security** — HMAC signature verification for incoming webhook events, ensuring only legitimate Paystack events reach our servers.

The integration lives in `src/lib/paystack.ts`:

- When `PAYSTACK_SECRET_KEY` is set (starting with `sk_test_` or `sk_live_`), we make real `fetch` calls to `https://api.paystack.co/transfer`.
- When the key is absent (local development), we fall back to a simulated success response so the UI remains functional without a live Paystack account.
- API routes capture Paystack error responses and log them to the database so the UI can display actionable messages.

## Architectural Summary

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 16 App Router | RSC, streaming, edge compatibility |
| Styling | Tailwind CSS 4 | Rapid premium UI, zero runtime cost |
| ORM | Prisma 7 + PostgreSQL | Type-safe relational data, migration safety |
| Auth | `jose` v6 | Lightweight JWT, edge-compatible |
| Payments | Paystack API | African payment infrastructure, kobo precision |
| Math | Pure functions in `split-engine.ts` | 100% testable, no floats, kobo integrity |
| Deployment | Vercel with Cron | Monthly pay-cycle automation |

## Pure Rules Engine (Split Engine)

The split calculation engine in `src/lib/split-engine.ts` is a **pure function** — it takes `grossSalaryKobo` and `rules` and returns split amounts. This design guarantees:

- **100% test coverage** (15 vitest tests covering percentage, fixed, hybrid, and priority-waterfall scenarios).
- **No floating-point drift** — all amounts are in kobo (integers), using `Math.floor()` for safe division.
- **Testability** — the function can be unit-tested in isolation without database or API calls.
- **Server Actions / API Routes** — the engine is invoked from both `Next.js Server Actions` and `API route handlers`, keeping business logic outside the web layer.

## Server Actions & API Routes

- **Server Components** fetch data directly; API routes handle write operations (pay cycle triggering, rule CRUD).
- **Scoped background images** for premium UI — we use CSS background images with `blur` and `opacity` filters for subtle hero sections, avoiding heavy hero video assets that would hurt mobile performance.
- **Atomic pay cycle** — the pay-cycle trigger uses Prisma `$transaction` to ensure all splits, pod increments, and split-record creation succeed or fail together.

## Deployment: Vercel Cron

A `vercel.json` root file configures the monthly pay-cycle cron:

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

This tells Vercel to invoke `/api/cron/paycycle` at midnight on the 1st of every month, aggregating all users' active rules and routing funds automatically.