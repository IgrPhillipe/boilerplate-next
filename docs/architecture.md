# Architecture

## Layer Diagram

```
app/                  — Next.js pages, layouts, API routes (App Router)
↓
src/providers/        — Global React providers (tRPC, ReactQuery, etc.)
↓
src/features/         — Domain-driven feature modules
↓
src/services/         — Client API layer (requests, hooks, query-keys, types)
↓
src/server/           — Server-only (tRPC routers, Prisma, next-auth)
↓
src/lib/              — Singletons (http, queryClient, trpc, ai, flags, utils)
↓
src/config/           — Validated env vars (Zod)
src/components/ui/    — shadcn/ui primitives
src/styles/           — Global CSS

src/tests/            — All tests (mirrors src/ structure)
```

Route groups: `app/(app)/` for main pages, `app/(auth)/` for auth flows.

Imports use `@` path aliases — see `docs/conventions.md`.

## Feature Scaffold

Every feature under `src/features/<name>/` **must** contain all 6 folders. Empty `index.ts` if unused:

```
src/features/<name>/
  components/         — UI components (folder-per-unit pattern)
  pages/              — Page components (folder-per-unit pattern)
  hooks/              — Feature-local hooks (folder-per-unit pattern)
  store/              — Zustand slices
  schemas/            — Zod schemas
  types/              — TypeScript types
  index.ts            — barrel re-export
```

## Providers

`src/providers/` holds all global React providers. Each provider follows the folder-per-unit pattern:

```
src/providers/
  <ProviderName>/
    <ProviderName>.tsx  — implementation
    index.ts            — re-exports the named export
  Providers/
    Providers.tsx       — composes all providers
    index.ts
  index.ts              — barrel
```

## Tests

All tests live inside `src/tests/`, mirroring the `src/` directory structure:

```
src/tests/
  unit/               — Vitest unit tests (mirrors src/ paths)
  e2e/                — Playwright e2e tests
```

## State Management

- **Server/cache:** TanStack Query via hooks in `src/services/<feature>/hooks/queries/` and `hooks/mutations/`
- **tRPC:** use `trpc.<router>.<procedure>.useQuery()` for fullstack type-safe calls
- **Global client:** Zustand `useAppStore` in `src/features/shared/store`
- **Local:** `useState`
- **Persisted:** `useLocalStorage` hook

## Services Pattern

Each feature service under `src/services/<feature>/` exports:

- `types.ts` — request/response interfaces
- `query-keys.ts` — typed key factories
- `requests.ts` — pure ky HTTP functions (no React, no hooks)
- `hooks/` — nested hook structure:
  ```
  hooks/
    queries/
      <useHookName>/
        <useHookName>.ts  — implementation
        index.ts          — re-export
      index.ts            — barrel for all queries
    mutations/
      <useHookName>/
        <useHookName>.ts  — implementation
        index.ts          — re-export
      index.ts            — barrel for all mutations
    index.ts              — barrel for all hooks
  ```
- `index.ts` — barrel re-export

Use services for external REST API calls. Use tRPC for internal fullstack type-safe calls.

## tRPC Pattern

Add routers in `src/server/trpc/routers/`. Register in `appRouter` in `routers/app.ts`.
Access client-side via `trpc.<router>.<procedure>`.

## RSC vs Client Components

- Default: Server Component (no `"use client"`)
- Add `"use client"` only when: hooks, event handlers, browser APIs, Zustand, TanStack Query hooks
- Never import from `src/server/` in client components
