# Architecture

Overview of the architectural decisions for this boilerplate.

---

## Layers

```
src/
├── app/              — Next.js routes: pages, layouts, route handlers (App Router)
├── instrumentation.ts — Next.js start hook: refuses an invalid production environment
├── proxy.ts          — Next.js proxy: the cookie check in front of protected routes
├── providers/        — Global React providers (MSW, React Query, tRPC)
├── features/         — Domain-driven feature modules
├── services/         — Client API layer per entity (requests, query hooks, schemas, MSW mocks)
├── mocks/            — MSW worker that serves the services' mocks in development
├── server/           — Server-only: Better Auth, Prisma, tRPC
├── lib/              — Singletons (http, query client, tRPC, AI, flags, dayjs, utils)
├── config/           — Validated env vars (Zod)
├── components/ui/    — shadcn/ui primitives
├── styles/           — Global CSS
├── types/            — Ambient declarations
└── tests/            — Journeys (e2e/), fixtures (fixtures/) and the test database setup
```

What each folder imports:

| Folder           | Imports from                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| `app/`           | `features/`, `components/`, `providers/`, `server/`, `styles/`                                     |
| `providers/`     | `lib/`, `mocks/` (loaded in the browser, in development only), the `AppRouter` type from `server/` |
| `features/`      | `components/`, `lib/`, its own folders, other features through their barrel (`@/features/shared`)  |
| `services/`      | `lib/` (`http`) and `@/features/shared` (`ApiResponse`)                                            |
| `mocks/`         | the `mocks/handlers.ts` of each service                                                            |
| `server/`        | `config/` and itself                                                                               |
| `lib/`           | `config/`, and the `AppRouter` type from `server/` (`lib/trpc.ts`)                                 |
| `config/`        | itself only (`instrumentation.ts`, at the root of `src/`, imports `config/startup.ts`)             |
| `components/ui/` | `lib/utils`                                                                                        |

Only server code (pages, layouts, route handlers and server actions in `app/`) imports values from `server/`; client code may import its types (`import type { AppRouter }`), which the build erases. Nothing imports `app/`.

Route groups: `src/app/(app)/` for main pages, `src/app/(auth)/` for auth flows.

Imports go through the `@/*` alias — see `docs/standards.md`, "Imports".

---

## Routing (App Router)

- Pages and layouts live in `src/app/`
- A route file stays thin and imports its page component from `@/features/<name>`, as `/` does with `HomePage`. The dashboard and the sign-in and sign-up pages are still written in their route files, where they call the session and the auth server actions
- API routes in `src/app/api/` (tRPC, Better Auth)

```
src/app/
├── layout.tsx                # root layout: <Providers>, global CSS
├── protected-pages.spec.ts   # fails when a protected page skips requireSession()
├── (app)/
│   ├── page.tsx              # imports HomePage from @/features/home
│   └── dashboard/            # protected: layout.tsx and page.tsx call requireSession()
│       ├── layout.tsx
│       └── page.tsx
├── (auth)/
│   ├── sign-in/page.tsx
│   └── sign-up/page.tsx
└── api/
    ├── auth/[...all]/route.ts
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
│   ├── schemas/     # Zod primitives (CPF, CNPJ, e-mail, phone, CEP, numbers)
│   ├── store/       # useAppStore
│   ├── types/       # ApiResponse and other shared types
│   ├── utils/       # formatters/, parser/, regex/, storage/: one function per file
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

- All 6 subfolders + `index.ts` are mandatory in every feature scaffold (`shared` has no `pages/` and adds `utils/`)
- Imports between features always via barrel: `@/features/home` ✅, `@/features/home/components/Hero` ❌
- `features/shared` contains no business logic — only reusable utilities

---

## Services

API access layer for external REST calls. Each entity gets its own folder.

```
services/<entity>/
├── index.ts
├── endpoints.ts      # the entity's paths, shared by requests and mocks
├── requests.ts       # pure functions on `http` (ky)
├── query-keys.ts
├── types.ts
├── schemas/
│   ├── <entity>.schema.ts
│   └── index.ts
├── mocks/
│   ├── factories.ts  # fake responses
│   └── handlers.ts   # MSW handlers, listed in src/mocks/handlers/index.ts
└── hooks/
    ├── queries/
    └── mutations/
```

Use services for external REST API calls. Use tRPC for internal fullstack type-safe calls. In development, `MockProvider` starts the MSW worker (`src/mocks/browser.ts`) with every service's handlers, so the API layer works without a backend.

---

## Server

Server-only code in `src/server/`:

- `trpc/` — routers, context, app router
- `db/` — Prisma client, schema and migrations (the generated client in `db/generated/` is gitignored; `pnpm db:generate` creates it)
- `auth/` — Better Auth: the shared options (`config.ts`), the session helpers (`session.ts`), the instance (`index.ts`), and the sign-in and sign-out flows (`flows.ts`) behind the server actions (`actions.ts`)

Never import `src/server/` from client components.

---

## tRPC

Add routers in `src/server/trpc/routers/`. Register in `appRouter` in `routers/app.ts`.  
Access client-side with `useTRPC()` from `@/lib/trpc` and TanStack Query, e.g. `useQuery(trpc.<router>.<procedure>.queryOptions(input))`.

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

| File                    | Exports                                    | Usage                                             |
| ----------------------- | ------------------------------------------ | ------------------------------------------------- |
| `lib/http.ts`           | `http` (ky)                                | HTTP client                                       |
| `lib/getQueryClient.ts` | `getQueryClient`                           | TanStack Query client (per request on the server) |
| `lib/trpc.ts`           | `TRPCProvider`, `useTRPC`, `useTRPCClient` | tRPC client for TanStack Query                    |
| `lib/ai.ts`             | `getOpenAI`                                | OpenAI via Vercel AI SDK (server only)            |
| `lib/flags.ts`          | `exampleFlag`                              | Feature flags (Flags SDK, server only)            |
| `lib/dayjs.ts`          | `dayjs` (default)                          | dayjs with the `pt-br` locale and its plugins     |
| `lib/utils.ts`          | `cn`                                       | Tailwind class merge                              |

---

## Config

Environment variables are validated with Zod in `src/config/client.ts` (`AppConfig`, safe for the browser, via `@/config`) and `src/config/server.ts` (`getServerConfig()`, server only, via `@/config/server`).

```typescript
import { AppConfig } from "@/config";
import { getServerConfig } from "@/config/server";
```

The client module reads each `NEXT_PUBLIC_*` variable by its full name so Next.js can inline it. The server module imports `server-only`, so importing it from a Client Component fails the build. The database variables, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are required; the GitHub keys and `OPENAI_API_KEY` are optional. `FLAGS_SECRET` is optional and validated by the server schema, but `getServerConfig()` doesn't return it: the Flags SDK reads it from the environment itself. The full list is in `docs/conventions.md` and `.env.example`.

`next build` needs none of them, so no module reads the environment when it is imported: `getServerConfig()` parses it on the first call, and whatever needs it is created on the first call too (`getDb()`, `getAuth()`). Never call one at module level. A production server still refuses to start on an invalid environment: `src/instrumentation.ts`, which Next.js runs when a server starts and never during a build, calls `refuseStartWithInvalidEnv()` (`src/config/startup.ts`), which names the variables, prints no value and exits with 1. It exits instead of throwing because Next.js only logs what `register()` throws and keeps serving 500s. In `pnpm dev` the error shows on the first request that reads the environment.

`src/config/database.ts` is the only place the database URL is built, with the user and password encoded. It imports nothing, so `prisma.config.ts` uses it too; without the `DB_*` variables the Prisma config has no datasource, which is enough for `prisma generate`.

---

## Auth

[Better Auth](https://www.better-auth.com) with the Prisma adapter, GitHub as the only provider, and sessions stored in the database (`Session` table). A session lasts 7 days and is renewed once a day while in use (`SESSION_LIFETIME` in `config.ts`). The cookie holds a signed session token; every check reads the session from the database, so signing out or deleting a user ends the session at once.

| Piece                                     | Role                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/server/auth/config.ts`               | `buildAuthOptions()`: providers, secret, base URL and session lifetime; `isGitHubConfigured()`. Imports nothing server-only, so test fixtures build the same rules on their own database                                                                                                             |
| `src/server/auth/index.ts`                | `getAuth()` (the instance, with `nextCookies()` last), `isGitHubSignInOffered()`, and `getSession()` / `requireSession()` built by `buildSessionHelpers()` in `session.ts`: `getSession()` reads the session once per render (React `cache`), `requireSession()` redirects to `/sign-in` without one |
| `src/server/auth/actions.ts`              | Server actions that wrap the flows of `flows.ts` (`buildAuthFlows()`): `signInWithGitHub` (starts OAuth, back to `/`; back to `/sign-in` when GitHub isn't configured) and `signOut` (back to `/sign-in`)                                                                                            |
| `src/app/api/auth/[...all]/route.ts`      | Better Auth's HTTP API under `/api/auth` (OAuth callback, `get-session`, `sign-out`)                                                                                                                                                                                                                 |
| `src/proxy.ts`                            | Redirects a request under `/dashboard` without a session cookie to `/sign-in`. It only checks that the cookie exists (`getSessionCookie`), without a database read, so it is fast but can be fooled by a stale or forged cookie                                                                      |
| `src/app/(app)/dashboard/`                | `layout.tsx` and `page.tsx` both call `requireSession()`. The layout alone isn't enough: a page renders and runs alongside its layout, so a page that skips the check leaks its output and runs its server code even when the layout redirects                                                       |
| `protectedProcedure` (`src/server/trpc/`) | The real check for the API: `createContext` (built by `buildCreateContext({ auth, db })`) reads the session from the request's cookie; without one the call fails with `UNAUTHORIZED`                                                                                                                |

The rule: **every protected page, server action and data access calls `requireSession()`** (or reads `ctx.session` through `protectedProcedure`). The proxy and a layout only redirect early; neither one protects what renders or runs below it. A new protected area adds its prefix to `PROTECTED_ROUTES` in `proxy.ts`, calls `requireSession()` in its layout and in each of its pages, actions and data functions. `src/app/protected-pages.spec.ts` fails when a page under a protected prefix doesn't call it.

GitHub sign-in is enabled only when `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` are set; until then the sign-in pages show a note instead of the button (they render per request, so the keys are read at runtime); the OAuth app's callback URL is `<BETTER_AUTH_URL>/api/auth/callback/github`. Add a provider in `buildAuthOptions()` and a server action next to `signInWithGitHub`.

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
├── **/<file>.spec.ts     — rule and contract tests, next to their source (no database)
├── **/<file>.db.spec.ts  — contracts on the test database
└── tests/
    ├── e2e/              — journeys, one <area>.e2e.ts per area, the app fixture (app.ts) and its global setup
    ├── fixtures/         — builders and fake data
    ├── database.ts       — creates, migrates and drops test databases
    ├── global-setup.ts   — the `db` project's database for the run
    └── setup-db.ts       — empties the tables before each `db` file
```

How this stack runs them is in [docs/testing-stack.md](testing-stack.md).
