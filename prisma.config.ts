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
    url: process.env.DATABASE_URL,
  },
});
