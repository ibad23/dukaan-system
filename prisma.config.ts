import "dotenv/config";

import { defineConfig } from "prisma/config";

// Prisma CLI config (migrate, generate, studio). The app's runtime connection is in server/db.ts.
// Migrations use DIRECT_URL: Supabase's session pooler (port 5432). The transaction pooler
// (DATABASE_URL, port 6543) cannot run migrations.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DIRECT_URL,
  },
});
