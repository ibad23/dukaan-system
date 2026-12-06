// Database client stub.
//
// Once Prisma is set up (`npm i prisma @prisma/client`, `npx prisma init`,
// DATABASE_URL pointing at Supabase), replace this file with a single shared
// PrismaClient instance, e.g.:
//
//   import { PrismaClient } from "@prisma/client";
//
//   const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
//   export const db = globalForPrisma.prisma ?? new PrismaClient();
//   if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
//
// (The global cache stops dev hot-reload from opening a new connection pool on every change.)
//
// Only repositories in server/repositories/ should import `db`.

export const db = null;
