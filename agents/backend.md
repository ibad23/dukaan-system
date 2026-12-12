# Dukaan — backend agent guide

Covers `app/api/**/route.ts`, Server Actions, data-loading pages and layouts, and
everything in `server/`. Shared rules are in `agents/general.md`.

## Layers

Requests flow one way, controller → service → repository → db (diagram in
`agents/general.md`). What each layer may do:

- **Controllers** (Route Handlers, Server Actions, and pages or layouts that load data)
  parse and validate input, check auth, call one service and shape the response. No
  business logic.
- **Services** are the only place for business rules, validation, calculations,
  orchestration across repositories, and transactions (`db.$transaction`). Services never
  touch `Request`/`Response` and never import Prisma at runtime.
- **Repositories** only read and write data. No business logic, no transactions, and they
  never call other repositories or services.
- `server/` never imports from `app/` or `components/`.

## Auth: server code is default-deny

Once auth exists, every Route Handler and every Server Action checks the session before
doing any work. Server Actions are publicly callable endpoints even when only our own UI
uses them. A route may skip the check only if it is meant to be public and that choice
is written down in the route. Do not rely on `proxy.ts` alone for auth.

## Input and results

- Validate input at the boundary with Zod.
- Actions return `{ isOk, data | error }` with an error code, never an error message.
  The UI turns the code into copy (see `agents/frontend.md`).

## Errors

Log the real error on the server. Never send a raw backend error (`error.message`, a
stack trace) to the client; return an error code instead.
