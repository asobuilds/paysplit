import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import type { PoolConfig } from 'pg';

// Reuse a single adapter + client across serverless invocations. Vercel
// re-imports this module per cold start; without globalThis caching, each
// start would build a brand-new pool and exhaust the Aiven connection pool
// (Prisma P2037).
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaAdapter: PrismaPg | undefined;
};

function buildAdapter(): PrismaPg {
  const poolConfig: PoolConfig = {
    connectionString: process.env.DATABASE_URL!,
    // Aiven presents a self-signed certificate chain that Node does not trust
    // by default. Bypass verification here (the raw pg script does the same).
    ssl: { rejectUnauthorized: false },
  };

  if (
    process.env.NODE_ENV === 'production' &&
    process.env.DATABASE_URL?.includes('aivencloud')
  ) {
    // Aiven on Vercel: a single, capped connection per runtime.
    poolConfig.max = Number(process.env.PG_POOL_MAX ?? 1);
  }

  return new PrismaPg(poolConfig);
}

if (!globalForPrisma.prismaAdapter) {
  globalForPrisma.prismaAdapter = buildAdapter();
}

if (!globalForPrisma.prisma) {
  globalForPrisma.prisma = new PrismaClient({
    adapter: globalForPrisma.prismaAdapter,
  });
}

export const prisma = globalForPrisma.prisma;

// Reuse the singleton in dev so hot reloads don't spawn new clients.
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
