import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

// Create the pg.Pool with resilient settings to survive Neon cold starts
const pgPool = new Pool({
  connectionString: process.env.POOLED_DATABASE_URL!,
  connectionTimeoutMillis: 30000,
  idleTimeoutMillis: 240000, // 4 minutes - prevents Neon from closing idle connections
  max: 10,
  ssl: { rejectUnauthorized: false },
});

// Attach error listener to prevent crashes from stale connections
pgPool.on('error', (err) => {
  console.error('Unexpected pool error:', err);
});

// PrismaPg adapter backed by the resilient pool
const adapter = new PrismaPg({
  pool: pgPool,
});

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Prisma error codes for transient connection failures worth retrying.
const RETRYABLE_ERROR_CODES = new Set(['P1001', 'P1017', 'P1008']);

// Also retry on ETIMEDOUT Neon cold starts.
const ETIMEDOUT_MESSAGE = 'ETIMEDOUT';

function isRetryable(error: unknown): boolean {
  const prismaError = error as { code?: string; message?: string };
  if (prismaError?.code && RETRYABLE_ERROR_CODES.has(prismaError.code)) {
    return true;
  }
  if (prismaError?.message?.includes(ETIMEDOUT_MESSAGE)) {
    return true;
  }
  return false;
}

/**
 * Runs a Prisma operation, retrying on transient connection errors
 * (P1001: can't reach database, P1017: closed connection, P1008: connection timeout,
 * ETIMEDOUT: Neon cold start) to smooth over pooler cold starts. Waits briefly
 * before each retry.
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  retries = 2
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (isRetryable(error) && attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}
