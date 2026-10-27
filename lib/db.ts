import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "@/lib/env";

function createDatabaseClient() {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  });
}

// Hot reload re-runs this module in development; reuse one client so each
// reload does not open a fresh connection pool.
const globalForDatabase = globalThis as unknown as {
  database?: ReturnType<typeof createDatabaseClient>;
};

export const db = globalForDatabase.database ?? createDatabaseClient();

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.database = db;
}
