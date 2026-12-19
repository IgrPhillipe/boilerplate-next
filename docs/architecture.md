# Architecture

Overview of the architectural decisions for this boilerplate.

---

## Layers

```
app/                  — Next.js pages, layouts, API routes (App Router)
↓
src/providers/        — Global React providers (tRPC, React Query, etc.)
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

src/tests/            — Journeys (e2e/) and test fixtures (fixtures/)
```

Route groups: `app/(app)/` for main pages, `app/(auth)/` for auth flows.

Imports use `@` path aliases — see `docs/conventions.md`.

---

## Routing (App Router)

- Pages and layouts live in `app/`
- Thin route files import page components from `@features/<name>`
- API routes in `app/api/` (tRPC, next-auth)

```
app/
├── layout.tsx
├── (app)/
│   └── page.tsx        # imports HomePage from @features/home
├── (auth)/
│   ├── sign-in/page.tsx
│   └── sign-up/page.tsx
└── api/
    ├── auth/[...nextauth]/route.ts
    └── trpc/[trpc]/route.ts
```

---

## Features

Domain-driven organization. Each feature is self-contained and exposes only via `index.ts`.

```
features/
├── shared/
│   ├── components/
│   ├── hooks/       # folder-per-unit (useLocalStorage/, useZodForm/)
│   ├── schemas/
│   ├── store/
│   ├── types/
│   └── index.ts
└── <feature>/
    ├── pages/
    ├── components/
    ├── hooks/
    ├── schemas/
    ├── store/
    ├── types/
    └── index.ts
```

Rules:

- All 6 subfolders + `index.ts` are mandatory in every feature scaffold
- Imports between features always via barrel: `@features/home` ✅, `@features/home/components/Hero` ❌
- `features/shared` contains no business logic — only reusable utilities

---

## Services

API access layer for external REST calls. Each entity gets its own folder.

```
services/<entity>/
├── index.ts
├── requests.ts
├── query-keys.ts
├── types.ts
└── hooks/
    ├── queries/
    └── mutations/
```

Use services for external REST API calls. Use tRPC for internal fullstack type-safe calls.

---

## Server

Server-only code in `src/server/`:

- `trpc/` — routers, context, app router
- `db/` — Prisma client, schema and migrations (the generated client in `db/generated/` is gitignored; `pnpm db:generate` creates it)
- `auth/` — next-auth configuration

Never import `src/server/` from client components.

---

## tRPC

Add routers in `src/server/trpc/routers/`. Register in `appRouter` in `routers/app.ts`.  
Access client-side with `useTRPC()` from `@lib/trpc` and TanStack Query, e.g. `useQuery(trpc.<router>.<procedure>.queryOptions(input))`.

---

## Providers

```
src/providers/
  <ProviderName>/
    <ProviderName>.tsx
    index.ts
  Providers/
    Providers.tsx       — composes all providers
    index.ts
  index.ts
```

---

## State

| Type                  | Tool                    | Location                                  |
| --------------------- | ----------------------- | ----------------------------------------- |
| Server / cache        | TanStack Query / tRPC   | `services/<entity>/hooks/` or `useTRPC()` |
| Global client-side    | Zustand (`useAppStore`) | `features/shared/store/`                  |
| Feature-scoped global | Zustand slice           | `features/<feature>/store/`               |
| Local component       | `useState`              | inline                                    |
| Local persisted       | `useLocalStorage`       | `features/shared/hooks/`                  |

---

## Lib (Singletons)

| File                  | Exports                                    | Usage                                             |
| --------------------- | ------------------------------------------ | ------------------------------------------------- |
| `lib/http.ts`         | `http` (ky)                                | HTTP client                                       |
| `lib/query-client.ts` | `getQueryClient`                           | TanStack Query client (per request on the server) |
| `lib/trpc.ts`         | `TRPCProvider`, `useTRPC`, `useTRPCClient` | tRPC client for TanStack Query                    |
| `lib/ai.ts`           | `openai`                                   | OpenAI via Vercel AI SDK (server only)            |
| `lib/flags.ts`        | `exampleFlag`                              | Feature flags (Flags SDK)                         |
| `lib/utils.ts`        | `cn`                                       | Tailwind class merge                              |

---

## Config

Environment variables are validated with Zod in `src/config/client.ts` (`AppConfig`, safe for the browser, via `@config`) and `src/config/server.ts` (`ServerConfig`, server only, via `@config/server`).

```typescript
import { AppConfig } from "@config";
import { ServerConfig } from "@config/server";
```

The client module reads each `NEXT_PUBLIC_*` variable by its full name so Next.js can inline it. The server module imports `server-only`, so importing it from a Client Component fails the build. The database variables and `AUTH_SECRET` are required.

---

## RSC vs Client Components

- Default: Server Component (no `"use client"`)
- Add `"use client"` only when: hooks, event handlers, browser APIs, Zustand, TanStack Query hooks
- Never import from `src/server/` in client components

---

## Tests

Journeys run in Playwright against `pnpm dev`; rule and contract tests run in Vitest. The standard, including what gets a test and the journey map, is [docs/testing.md](testing.md).

```
src/
├── **/<file>.spec.ts    — rule and contract tests, next to their source
└── tests/
    ├── e2e/             — journeys, one <area>.e2e.ts per area, and the app fixture (app.ts)
    └── fixtures/        — builders and fake data
```
