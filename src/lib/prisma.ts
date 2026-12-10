import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool, type PoolConfig } from 'pg';

// Reuse a single underlying pool + adapter across serverless invocations.
// Vercel re-imports this module per cold start; without globalThis caching,
// each start would build a brand-new `pg.Pool` and exhaust the Aiven
// connection pool (Prisma P2037).
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaPool: Pool | undefined;
  prismaAdapter: PrismaPg | undefined;
};

function buildPool(): Pool {
  const poolConfig: PoolConfig = {
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  };

  if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL?.includes('aivencloud')) {
    // Aiven on Vercel: a single, TLS-verified, capped connection per runtime.
    poolConfig.max = Number(process.env.PG_POOL_MAX ?? 1);
  }

  return new Pool(poolConfig);
}

if (!globalForPrisma.prismaPool) {
  globalForPrisma.prismaPool = buildPool();
}

if (!globalForPrisma.prismaAdapter) {
  globalForPrisma.prismaAdapter = new PrismaPg(globalForPrisma.prismaPool);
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
