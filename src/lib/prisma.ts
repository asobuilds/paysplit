import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const dbUrl = new URL(process.env.POOLED_DATABASE_URL!);

const adapter = new PrismaPg({
  host: dbUrl.hostname,
  port: parseInt(dbUrl.port) || 5432,
  database: dbUrl.pathname.slice(1),
  user: dbUrl.username,
  password: dbUrl.password,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 30000,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function withRetry<T>(
  operation: () => Promise<T>,
  retries = 2
): Promise<T> {
  const RETRYABLE_ERRORS = ['P1001', 'P1017', 'P1008'];
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const prismaError = error as { code?: string };
      const isRetryable =
        prismaError?.code && RETRYABLE_ERRORS.includes(prismaError.code);

      if (attempt < retries && isRetryable) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}
