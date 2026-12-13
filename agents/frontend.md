# Dukaan — frontend agent guide

Covers `components/`, `hooks/` and the UI side of `app/`. Shared rules are in
`agents/general.md`.

## Components and data

- **Components** never import from `server/` (type-only imports are fine). Pages, layouts
  and Server Actions in `app/` load data and pass it down as props.
- Server Components by default; add `"use client"` only for interactivity or browser APIs.
- Client components get Server Actions as props from the page; the prop types live in
  the feature's `components/<feature>/*.types.ts`.
- `components/ui/` holds shadcn/ui primitives (added with `npx shadcn add`; edit freely).

## Errors shown to users

Never show raw backend errors (`error.message`, a 5xx body, a network error) in the UI.
Show copy from constants. Actions return `{ isOk, data | error }` with an error code; the
UI maps the code to copy in the feature's `*.constants.ts`.

## Links

Open external links in a new tab with `noopener,noreferrer`.
