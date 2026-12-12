# Dukaan — database agent guide

Prisma on Supabase Postgres. Covers `prisma/`, `prisma.config.ts` and `generated/prisma/`.
Shared rules are in `agents/general.md`; repository rules are in `agents/backend.md`.

## Commands

| Command               | What it does                        |
| --------------------- | ----------------------------------- |
| `npm run db:migrate`  | Create and apply a migration (dev)  |
| `npm run db:deploy`   | Apply pending migrations (Supabase) |
| `npm run db:generate` | Regenerate the Prisma client        |
| `npm run db:studio`   | Prisma Studio                       |

## Migrations: schema and code deploy separately

A migration can run before or after the code that uses it, and a rollback can put old
code on a new schema. Neither may cause errors:

- **New column:** nullable or with a default.
- **Removed column:** first ship code that no longer reads or writes it, then drop the
  column in a later release.
- **Renamed column:** add the new column, write both, read the new one with a fallback to
  the old one, and drop the old one in a later release.
- Create migrations with `npm run db:migrate -- --create-only --name <name>`, review the SQL,
  then apply. Never edit a migration that has already been applied.

## Supabase specifics

- **Two connection strings** (see `.env.example`): `DATABASE_URL` is the transaction pooler
  (port 6543), used by the app; `DIRECT_URL` is the session pooler (port 5432), used by
  Prisma migrations.
- **Every new table enables row level security in its migration**
  (`ALTER TABLE "x" ENABLE ROW LEVEL SECURITY;`). Supabase serves the `public` schema
  through its Data API; RLS with no policies blocks that, while Prisma (the table owner)
  is unaffected.
- **Names are snake_case in the database**: tables plural (`sale_items`), columns
  `snake_case`. In `schema.prisma`, use `@@map` and `@map`.
- **Every table has `created_at`, `updated_at` and `deleted_at`.** Rows are soft-deleted;
  repositories filter `deletedAt: null` on every normal read.
- **A `users` row's id is the id of its Supabase Auth user** (`auth.users`). Passwords
  live there, not in our table; `users.password` is unused and will be dropped.
- **CHECK constraints** are not expressible in `schema.prisma`; add them by hand to the
  migration SQL. Prisma leaves them alone.
