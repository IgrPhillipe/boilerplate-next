# Architecture

## Layer Diagram

```
app/                  — Next.js pages, layouts, API routes (App Router)
↓
src/providers/        — Global React providers (tRPC, ReactQuery, etc.)
↓
src/features/         — Domain-driven (components, hooks, pages, store, schemas per feature)
↓
src/services/         — Client API layer (requests, hooks, query-keys, types)
↓
src/server/           — Server-only (tRPC routers, Prisma, next-auth)
↓
src/lib/              — Singletons (http, queryClient, trpc, ai, utils)
↓
src/config/           — Validated env vars (Zod)

src/tests/            — All tests (mirrors src/ structure)
```

## State Management

- **Server/cache:** TanStack Query via hooks in `src/services/<feature>/hooks/queries/` and `hooks/mutations/`
- **tRPC:** use `trpc.<router>.<procedure>.useQuery()` for fullstack type-safe calls
- **Global client:** Zustand `useAppStore` in `src/features/shared/store`
- **Local:** `useState`
- **Persisted:** `useLocalStorage` hook

## Services Pattern

Each feature service exports:
- `types.ts` — request/response interfaces
- `query-keys.ts` — typed key factories
- `requests.ts` — pure ky HTTP functions (no React, no hooks)
- `hooks/` — nested hook structure:
  - `hooks/queries/<useHookName>/<useHookName>.ts` + `index.ts`
  - `hooks/mutations/<useHookName>/<useHookName>.ts` + `index.ts`
  - `hooks/queries/index.ts` — barrel for all queries
  - `hooks/mutations/index.ts` — barrel for all mutations
  - `hooks/index.ts` — barrel for all hooks
- `index.ts` — barrel re-export

Use services for external REST API calls. Use tRPC for internal fullstack type-safe calls.

## tRPC Pattern

Add routers in `src/server/trpc/routers/`. Register in `appRouter` in `routers/app.ts`.
Access client-side via `trpc.<router>.<procedure>`.

## RSC vs Client Components

- Default: Server Component (no `"use client"`)
- Add `"use client"` only when: hooks, event handlers, browser APIs, Zustand, TanStack Query hooks
- Never import from `src/server/` in client components
