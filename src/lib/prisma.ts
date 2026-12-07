import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Build the pooled connection string and guarantee a connect_timeout so the
// Neon pooler does not leave the driver hanging on ETIMEDOUT.
function getPooledConnectionString(): string {
  const url =
    process.env.POOLED_DATABASE_URL || process.env.DATABASE_URL!;

  if (!url.includes('connect_timeout=')) {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}connect_timeout=15`;
  }

  return url;
}

// Runtime uses the pooled connection with an explicit connect timeout.
const adapter = new PrismaPg({
  connectionString: getPooledConnectionString(),
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
