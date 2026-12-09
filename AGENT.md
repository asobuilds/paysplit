# AGENT.md — PaySplit Agent Rules

This file is the contract for **future AI agents** working on PaySplit. Read it before touching code. When in doubt, prefer the smallest, most typed, most reversible change.

---

## 1. Strict Rule: Standard Prisma Singleton — No Custom PG Adapters

Use a **standard Prisma client singleton**. Do **not** introduce `@prisma/adapter-pg`, `pg.Pool`, or custom SSL/driver wiring.

```ts
// src/lib/prisma.ts — the ONLY acceptable pattern
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- All components and route handlers import `prisma` from `@/lib/prisma`. Never instantiate `new PrismaClient()` elsewhere.
- Configure TLS/SSL through the `DATABASE_URL` connection string (e.g. `?sslmode=require`) — **not** through a custom adapter or `Pool` options.
- If `src/lib/prisma.ts` currently contains a `PrismaPg` adapter or `pg.Pool`, treat it as **legacy** and migrate it to the standard singleton above.

---

## 2. Authentication Flow

- **Session token:** a stateless JWT signed with `jose` (HS256), stored in an **HttpOnly cookie named `paysplit_session`**.
- **Source of truth:** `src/lib/auth.ts`
  - `hashPassword` / `verifyPassword` — bcryptjs.
  - `createSession(userId)` — signs `{ userId }` with a 7-day expiry and sets the cookie.
  - `getSession()` — reads and verifies the cookie; returns `{ userId } | null`.
  - `deleteSession()` — clears the cookie.
- **Next.js 15/16 async cookies:** `cookies()` is asynchronous. **Always `await` it.**

  ```ts
  const cookieStore = await cookies();
  const token = cookieStore.get("paysplit_session")?.value;
  ```

  A missing `await` (or `cookies().get(...)`) is a bug.

- **Server components:** read the session with `getSession()` and `redirect("/login")` if absent.
- **API route handlers:** call `await getSession()` and return `401 Unauthorized` if absent. Never trust client-supplied user IDs.
- **Server-side fetches to internal APIs do NOT forward cookies automatically.** If a server component must call a sibling API route, forward the cookie header explicitly (see `src/app/(dashboard)/rules/page.tsx`), or query Prisma directly.
- **User scoping:** every query must filter by `userId` (`where: { id, userId }`) so users cannot read or mutate another user's data.

---

## 3. API Route Pattern

- **Always** add the dynamic directive to route handlers that read cookies, sessions, or live data:

  ```ts
  export const dynamic = "force-dynamic";
  ```

  This prevents Next.js from caching a `GET` (and from serving a stale/401 response).

- Validate request bodies with **Zod** (`safeParse`) and return `400` with `parsed.error.issues`.
- Order of operations in handlers:
  1. Parse/validate JSON body.
  2. `const session = await getSession();` → `401` if null.
  3. `const { userId } = session;`
  4. Ownership check (`findFirst({ where: { id, userId } })`) → `404` if not found.
  5. Perform the mutation/query; return JSON.
- Never log secrets. Avoid exposing stack traces to clients.
- Dynamic route params are async in Next 15/16:

  ```ts
  type RouteContext = { params: Promise<{ id: string }> };
  const { id } = await params;
  ```

- Existing route families: `auth/*`, `rules/*`, `savings/[id]` (maps to the `Goal` model), `goals/*`, `paycycle/*`.

---

## 4. Financial Integrity

- **Money is integer kobo.** Never use floats for money. Convert at the UI boundary (`value * 100`) and store integers.
- **Atomic execution.** Split execution must run inside Prisma `$transaction`.
- **Pure engine.** `src/lib/split-engine.ts` stays a pure function with 100% test coverage. Do not add I/O to it.
- **No overfunding.** Clamp goal contributions to `targetAmount`.
- **Never hardcode seeds/users in production paths.** (Some MVP POST handlers upsert a placeholder user — do not replicate this pattern in new code.)

---

## 5. Layout & UI Structure

The authenticated shell lives in `src/app/(dashboard)/layout.tsx`.

- **Page frame:** `relative flex-1 w-full` `<main>` inside a `min-h-screen flex flex-col bg-[#09090b]` wrapper. Footer uses `bg-[#111115] border-t border-white/5 py-12`.
- **Scoped background images:** background photos belong to a specific hero, never the whole layout. Wrap hero content in:

  ```tsx
  <div className="relative isolate overflow-hidden w-full pb-24 pt-16">
    <Image src="/images/<asset>.jpg" fill priority
      className="object-cover object-center z-0 opacity-70" alt="..." />
    <div className="absolute inset-0 z-0 bg-black/40" />
    <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent z-0 pointer-events-none" />
    <div className="relative z-10 ..."> {/* content */} </div>
  </div>
  ```

  - Keep the image at `z-0` and content at `z-10`; `isolate` creates a stacking context so the image isn't hidden behind the page background.
  - The gradient must fade into the section's solid background color (`#09090b`). Use `h-40`/`h-64` and `from-[#09090b] via-[#09090b]/60` for a soft blend — avoid hard cuts.
  - Solid content sections below the hero use `bg-[#09090b]`.
- **Cards:** glassmorphism via `GlassCard` (`bg-white/5 border border-white/10 backdrop-blur`), with `transition-all duration-300 hover:scale-[1.02] hover:border-emerald-500/30`.
- **Readability:** hero copy sits on a translucent panel (`bg-black/40 backdrop-blur-md border border-white/10 rounded-3xl`).
- **Accent palette:** emerald/cyan for positive actions and gradients, purple for rules/automation, red for destructive.
- **Animation:** reuse `Reveal` / `Stagger` from `src/components/motion/Reveal.tsx`. `tw-animate-css` is imported in `globals.css` for `animate-in fade-in slide-in-from-bottom-4` utilities.
- **Interactive cards:** use an absolute overlay `<Link>` for the whole-card click target and elevate nested controls (menus, contribution forms) with `relative z-20` so they remain clickable.

---

## 6. Commands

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

## 7. Definition of Done

Before handing work back:

1. `npm run build` passes (TypeScript + routing).
2. Money is in kobo; no floats.
3. New API routes use `export const dynamic = "force-dynamic"` and session checks.
4. User data is scoped by `userId`.
5. UI changes respect the layout/background/gradient conventions above.
