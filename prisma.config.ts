import { config as loadEnvFile } from "dotenv";
import { defineConfig } from "prisma/config";

// Next.js reads .env.local on its own; the Prisma CLI does not, so load it here.
loadEnvFile({ path: ".env.local", quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Migrations need a direct (unpooled) connection; Neon gives one without "-pooler" in the host.
    url: process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL,
  },
});
