import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Runtime uses the pooled Neon connection with a 30s connect timeout to
// survive cold starts. Prisma 7's @prisma/adapter-pg does not honor the
// connect_timeout URL parameter, so it is set programmatically here.
// Neon requires a permissive SSL handshake with node-pg's default config.
const adapter = new PrismaPg({
  connectionString: process.env.POOLED_DATABASE_URL!,
  connectionTimeoutMillis: 30000,
  ssl: { rejectUnauthorized: false },
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Prisma/pg error codes for transient connection failures worth retrying.
// P1008 (connection timeout) is what Prisma 7's node-pg adapter throws.
const RETRYABLE_ERROR_CODES = new Set(['P1001', 'P1017', 'P1008']);

// Neon cold starts need a moment to wake up before the next attempt.
const RETRY_DELAY_MS = 2000;

function isRetryable(error: unknown): boolean {
  const prismaError = error as { code?: string; message?: string };
  if (prismaError?.code && RETRYABLE_ERROR_CODES.has(prismaError.code)) {
    return true;
  }
  return Boolean(prismaError?.message?.includes('ETIMEDOUT'));
}

/**
 * Runs a Prisma operation, retrying on transient connection errors
 * (P1001: can't reach database, P1017: connection closed, P1008: timeout)
 * to smooth over Neon pooler cold starts. Waits briefly before each retry.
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
      if (attempt < retries && isRetryable(error)) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}
