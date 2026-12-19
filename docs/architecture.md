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
src/server/           — Server-only (tRPC routers, Prisma, Better Auth)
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
- API routes in `app/api/` (tRPC, Better Auth)

```
app/
├── layout.tsx
├── (app)/
│   ├── page.tsx        # imports HomePage from @features/home
│   └── dashboard/      # protected: layout.tsx checks the session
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
- `auth/` — Better Auth: the shared options (`config.ts`), the session helpers (`session.ts`), the instance (`index.ts`), and the sign-in and sign-out flows (`flows.ts`) behind the server actions (`actions.ts`)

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

The client module reads each `NEXT_PUBLIC_*` variable by its full name so Next.js can inline it. The server module imports `server-only`, so importing it from a Client Component fails the build. The database variables, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are required.

---

## Auth

[Better Auth](https://www.better-auth.com) with the Prisma adapter, GitHub as the only provider, and sessions stored in the database (`Session` table). A session lasts 7 days and is renewed once a day while in use (`SESSION_LIFETIME` in `config.ts`). The cookie holds a signed session token; every check reads the session from the database, so signing out or deleting a user ends the session at once.

| Piece                                     | Role                                                                                                                                                                                                                                                                                   |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/server/auth/config.ts`               | `buildAuthOptions()`: providers, secret, base URL and session lifetime; `isGitHubConfigured()`. Imports nothing server-only, so test fixtures build the same rules on their own database                                                                                               |
| `src/server/auth/index.ts`                | `auth` (the instance, with `nextCookies()` last), `GITHUB_SIGN_IN`, and `getSession()` / `requireSession()` built by `buildSessionHelpers()` in `session.ts`: `getSession()` reads the session once per render (React `cache`), `requireSession()` redirects to `/sign-in` without one |
| `src/server/auth/actions.ts`              | Server actions that wrap the flows of `flows.ts` (`buildAuthFlows()`): `signInWithGitHub` (starts OAuth, back to `/`; back to `/sign-in` when GitHub isn't configured) and `signOut` (back to `/sign-in`)                                                                              |
| `src/app/api/auth/[...all]/route.ts`      | Better Auth's HTTP API under `/api/auth` (OAuth callback, `get-session`, `sign-out`)                                                                                                                                                                                                   |
| `src/proxy.ts`                            | Redirects a request under `/dashboard` without a session cookie to `/sign-in`. It only checks that the cookie exists (`getSessionCookie`), without a database read, so it is fast but can be fooled by a stale or forged cookie                                                        |
| `src/app/(app)/dashboard/`                | `layout.tsx` and `page.tsx` both call `requireSession()`. The layout alone isn't enough: a page renders and runs alongside its layout, so a page that skips the check leaks its output and runs its server code even when the layout redirects                                         |
| `protectedProcedure` (`src/server/trpc/`) | The real check for the API: `createContext` (built by `buildCreateContext({ auth, db })`) reads the session from the request's cookie; without one the call fails with `UNAUTHORIZED`                                                                                                  |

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
├── **/<file>.spec.ts    — rule and contract tests, next to their source
└── tests/
    ├── e2e/             — journeys, one <area>.e2e.ts per area, and the app fixture (app.ts)
    └── fixtures/        — builders and fake data
```
