<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Dukaan — general agent guide

One Next.js app that serves both the frontend and the backend. Database: Prisma on
Supabase Postgres. Auth: Supabase Auth, with user-name login (see `agents/backend.md`).
Package manager: **npm**.

**What we're building:** an inventory and sales system for one shop. Read `docs/prd.md` for scope,
requirements, business rules and open questions before building a feature. Anything it lists as out
of scope is not built without a change request.

This file holds what applies everywhere. The rest of the guide:

- `agents/backend.md`: controllers, services, repositories, auth, server-side errors.
- `agents/frontend.md`: components, Server and Client Components, user-facing errors.
- `agents/database.md`: migrations, Supabase specifics, the `db:*` commands.

## Commands

| Command                                   | What it does                        |
| ----------------------------------------- | ----------------------------------- |
| `npm run dev`                             | Dev server on http://localhost:3000 |
| `npm run lint` / `npm run lint:fix`       | ESLint (includes the layer rules)   |
| `npm run format` / `npm run format:check` | Prettier                            |
| `npm run typecheck`                       | `tsc --noEmit`                      |
| `npm run build`                           | Production build                    |

The database commands (`npm run db:*`) are in `agents/database.md`.

The pre-commit hook runs ESLint and Prettier on staged files, then `npm run typecheck`.
Before pushing, run `lint`, `format:check`, `typecheck` and `build`.

## Structure

```
app/                     Routing: pages, layouts, API routes (app/api/**/route.ts), Server Actions
components/              UI components, one folder per feature. No backend imports.
  ui/                    shadcn/ui primitives (added with `npx shadcn add`; edit freely)
  scanner/               Barcode scanner hook (keyboard-wedge) and status badge
lib/utils.ts             `cn()` class-name helper (used by shadcn)
public/brand/            Habib Dukan and Habib University logos (receipt header, PRD FR-4.7)
hooks/                   Client hooks
server/
  services/              Business logic        *.service.ts
  repositories/          Data access           *.repository.ts
  db.ts                  The one Prisma client
  supabase.ts            Supabase clients, for Supabase Auth only
proxy.ts                 Renews the session cookies; sends signed-out visitors to /login
scripts/                 One-off Node scripts (create-admin.mjs makes the first admin)
prisma/schema.prisma     Database schema (diagram: prisma/erd.png)
prisma/migrations/       Prisma migrations
prisma.config.ts         Prisma CLI config (migrations use DIRECT_URL)
generated/prisma/        Generated Prisma client (gitignored, built on npm install)
agents/                  Agent guides (this file, backend, frontend, database)
```

## Layers

Requests flow one way:

```
route.ts / Server Action / page  →  service  →  repository  →  db (Prisma)
```

What each server layer may do is in `agents/backend.md`; what components may import is in
`agents/frontend.md`.

ESLint enforces the import rules (`eslint.config.mjs`). Fix the import; don't disable the
rule.

## Naming and style

- Files and folders: kebab-case. Suffixes: `*.service.ts`, `*.repository.ts`,
  `*.types.ts`, `*.constants.ts`.
- Booleans start with `is`, `has` or `can`. Functions start with a verb.
- Named exports. No barrel `index.ts` files.
- Prefer `interface` for object shapes. No `any`, no `@ts-ignore`.
- More than two parameters, or two of the same type: pass one object
  (`createOrder({ shopId, items, customerId })`).
