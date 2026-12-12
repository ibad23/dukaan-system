<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Dukaan — agent guide

One Next.js app that serves both the frontend and the backend. Database: Prisma on
Supabase Postgres. Auth: not chosen yet. Package manager: **npm**.

**What we're building:** an inventory and sales system for one shop. Read `docs/prd.md` for scope,
requirements, business rules and open questions before building a feature. Anything it lists as out
of scope is not built without a change request.

## Commands

| Command                                   | What it does                        |
| ----------------------------------------- | ----------------------------------- |
| `npm run dev`                             | Dev server on http://localhost:3000 |
| `npm run lint` / `npm run lint:fix`       | ESLint (includes the layer rules)   |
| `npm run format` / `npm run format:check` | Prettier                            |
| `npm run typecheck`                       | `tsc --noEmit`                      |
| `npm run build`                           | Production build                    |
| `npm run db:migrate`                      | Create and apply a migration (dev)  |
| `npm run db:deploy`                       | Apply pending migrations (Supabase) |
| `npm run db:generate`                     | Regenerate the Prisma client        |
| `npm run db:studio`                       | Prisma Studio                       |

The pre-commit hook runs ESLint and Prettier on staged files, then `npm run typecheck`.
Before pushing, run `lint`, `format:check`, `typecheck` and `build`.

## Structure

```
app/                     Routing: pages, layouts, API routes (app/api/**/route.ts), Server Actions
components/              UI components, one folder per feature. No backend imports.
  ui/                    shadcn/ui primitives (added with `npx shadcn add`; edit freely)
  scanner/               Barcode scanner hook (keyboard-wedge) and status badge
lib/utils.ts             `cn()` class-name helper (used by shadcn)
hooks/                   Client hooks
server/
  services/              Business logic        *.service.ts
  repositories/          Data access           *.repository.ts
  db.ts                  The one Prisma client
prisma/schema.prisma     Database schema (diagram: prisma/erd.png)
prisma/migrations/       Prisma migrations
prisma.config.ts         Prisma CLI config (migrations use DIRECT_URL)
generated/prisma/        Generated Prisma client (gitignored, built on npm install)
```

## Layers

Requests flow one way:

```
route.ts / Server Action / page  →  service  →  repository  →  db (Prisma)
```

- **Controllers** (Route Handlers, Server Actions, and pages or layouts that load data)
  parse and validate input, check auth, call one service and shape the response. No
  business logic.
- **Services** are the only place for business rules, validation, calculations,
  orchestration across repositories, and transactions (`db.$transaction`). Services never
  touch `Request`/`Response` and never import Prisma at runtime.
- **Repositories** only read and write data. No business logic, no transactions, and they
  never call other repositories or services.
- **Components** never import from `server/` (type-only imports are fine). Pages, layouts
  and Server Actions in `app/` load data and pass it down as props.
- `server/` never imports from `app/` or `components/`.

ESLint enforces the import rules (`eslint.config.mjs`). Fix the import; don't disable the
rule.

## Auth: server code is default-deny

Once auth exists, every Route Handler and every Server Action checks the session before
doing any work. Server Actions are publicly callable endpoints even when only our own UI
uses them. A route may skip the check only if it is meant to be public and that choice
is written down in the route. Do not rely on `proxy.ts` alone for auth.

## Database migrations: schema and code deploy separately

A migration can run before or after the code that uses it, and a rollback can put old
code on a new schema. Neither may cause errors:

- **New column:** nullable or with a default.
- **Removed column:** first ship code that no longer reads or writes it, then drop the
  column in a later release.
- **Renamed column:** add the new column, write both, read the new one with a fallback to
  the old one, and drop the old one in a later release.
- Create migrations with `npm run db:migrate -- --create-only --name <name>`, review the SQL,
  then apply. Never edit a migration that has already been applied.

## Database: Supabase specifics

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
- **CHECK constraints** are not expressible in `schema.prisma`; add them by hand to the
  migration SQL. Prisma leaves them alone.

## Errors shown to users

Never show raw backend errors (`error.message`, a 5xx body, a network error) in the UI.
Show copy from constants. Log the real error on the server.

## Naming and style

- Files and folders: kebab-case. Suffixes: `*.service.ts`, `*.repository.ts`,
  `*.types.ts`, `*.constants.ts`.
- Booleans start with `is`, `has` or `can`. Functions start with a verb.
- Named exports. No barrel `index.ts` files.
- Prefer `interface` for object shapes. No `any`, no `@ts-ignore`.
- More than two parameters, or two of the same type: pass one object
  (`createOrder({ shopId, items, customerId })`).
- Server Components by default; add `"use client"` only for interactivity or browser APIs.
- Validate input at the boundary with Zod.
- Client components get Server Actions as props from the page; the prop types live in
  the feature's `components/<feature>/*.types.ts`. Actions return `{ isOk, data | error }`
  with an error code; the UI maps the code to copy in `*.constants.ts`.
- Open external links in a new tab with `noopener,noreferrer`.
