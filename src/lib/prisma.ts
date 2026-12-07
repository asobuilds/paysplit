import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Runtime uses the pooled Neon connection with a 30s connect timeout to
// survive cold starts. Prisma 7's @prisma/adapter-pg does not honor the
// connect_timeout URL parameter, so it is set programmatically here.
const adapter = new PrismaPg({
  connectionString: process.env.POOLED_DATABASE_URL!,
  connectionTimeoutMillis: 30000,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Prisma error codes for transient connection failures worth retrying.
const RETRYABLE_ERROR_CODES = new Set(['P1001', 'P1017']);

/**
 * Runs a Prisma operation, retrying on transient connection errors
 * (P1001: connect timeout, P1017: closed connection) to smooth over Neon
 * pooler cold starts.
 */
export async function withRetry<T>(operation: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const prismaError = error as { code?: string };
      if (
        attempt < retries &&
        prismaError?.code &&
        RETRYABLE_ERROR_CODES.has(prismaError.code)
      ) {
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}
