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

Every page, Route Handler and Server Action checks the session and role before doing any
work. Server Actions are publicly callable endpoints even when only our own UI uses them.
A route may skip the check only if it is meant to be public and that choice is written
down in the route. Do not rely on `proxy.ts` alone for auth.

- **Pages and layouts:** `await requirePageAccess(ADMIN_ONLY)` from `app/access.ts`. It
  redirects a signed-out visitor to `/login` and a user with the wrong role to `/`.
- **Server Actions:** first line is `findActionAccessError(ADMIN_ONLY)`; return its code
  (`signed_out`, `forbidden`) as the action's error.
- **Route Handlers:** call `getSessionUser()` or `checkAccess()` from
  `server/services/auth.service.ts` and answer 401 or 403.

How login works:

- **Supabase Auth holds the password; our `users` table holds the user name and role.**
  The two share one id. `createUser` in `user.service.ts` writes both and undoes the
  first if the second fails. Create, reset and delete users only through that service.
- **People log in with a user name.** Supabase Auth needs an email, so the auth user is
  stored as `<user name>@dukaan.local` (a made-up domain; `auth.repository.ts`). No email
  is ever sent, and public sign-up stays switched off in the Supabase dashboard.
- **The role is read from our `users` table on every request**, not from the session
  cookie, so removing a user or changing a role takes effect at once.
- **`proxy.ts` renews the session cookies** before each request, because pages cannot
  set cookies. It also redirects signed-out page loads, as a convenience only.
- **The first admin** is made with `npm run auth:create-admin -- <user name> <password>`;
  every other user is added by an admin on the Users page.

## Input and results

- Validate input at the boundary with Zod.
- Actions return `{ isOk, data | error }` with an error code, never an error message.
  The UI turns the code into copy (see `agents/frontend.md`).

## Errors

Log the real error on the server. Never send a raw backend error (`error.message`, a
stack trace) to the client; return an error code instead.
