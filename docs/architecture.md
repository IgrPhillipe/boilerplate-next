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
├── services/         — External API layer per entity (none yet; see "External APIs")
├── mocks/            — MSW worker that mocks external APIs in development
├── server/           — Server-only: Better Auth, Prisma, tRPC
├── lib/              — Singletons (http, query client, tRPC, dayjs, utils)
├── config/           — Validated env vars (Zod)
├── components/       — Shared components, and shadcn/ui primitives in ui/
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
| `services/`      | `lib/` (`http`) and `@/features/shared`                                                            |
| `mocks/`         | `config/` and the `mocks/handlers.ts` of each service                                              |
| `server/`        | `config/` and itself                                                                               |
| `lib/`           | `config/`, `mocks/ready` (`lib/http.ts`), and the `AppRouter` type from `server/`                  |
| `config/`        | itself only (`instrumentation.ts`, at the root of `src/`, imports `config/startup.ts`)             |
| `components/ui/` | `lib/utils`                                                                                        |
| `components/`    | `components/ui/` and `lib/`                                                                        |

Only server code (pages, layouts, route handlers and server actions in `app/`) imports values from `server/`; client code may import its types (`import type { AppRouter }`), which the build erases. Nothing imports `app/`.

Route groups: `src/app/(app)/` for main pages, `src/app/(auth)/` for auth flows.

Imports go through the `@/*` alias — see `docs/standards.md`, "Imports".

---

## Routing (App Router)

- Pages and layouts live in `src/app/`
- A route file stays thin and imports its page component from `@/features/<name>`, as `/` does with `HomePage`. The dashboard and the sign-in page are still written in their route files, where they call the session and the auth server actions
- API routes in `src/app/api/` (tRPC, Better Auth)

```
src/app/
├── layout.tsx                # root layout: <Providers>, global CSS
├── error.tsx                 # the screen of a page that throws
├── not-found.tsx             # the screen of an unknown address
├── protected-pages.spec.ts   # fails when a protected page skips requireSession()
├── (app)/
│   ├── page.tsx              # imports HomePage from @/features/home
│   └── dashboard/            # protected: layout.tsx and page.tsx call requireSession()
│       ├── layout.tsx
│       └── page.tsx
├── (auth)/
│   └── sign-in/page.tsx
└── api/
    ├── auth/[...all]/route.ts
    └── trpc/[trpc]/route.ts
```

---

## Error and not-found screens

- `src/app/not-found.tsx` answers an unknown address and `notFound()`.
- `src/app/error.tsx` takes the place of a page that throws, with "Try again" (`retry()` asks for the page and renders it again). It never shows the error's message or stack, only the `digest` that Next.js gives an error thrown on the server.
- Both render `StatusScreen` (`src/components/StatusScreen/`): a `main` landmark whose heading takes the focus, with a link home.
- A failure in the root layout or in `Providers` is above `error.tsx`, so Next.js's own global error screen shows. An app that grows either one adds `src/app/global-error.tsx`.

---

## Features

Domain-driven organization. Each feature is self-contained and exposes only via `index.ts`.

```
features/
├── shared/
│   ├── components/
│   ├── hooks/       # folder-per-unit (useLocalStorage/, useZodForm/)
│   ├── schemas/     # Zod primitives (CPF, CNPJ, e-mail, phone, CEP, numbers)
│   ├── store/       # Zustand stores shared by features
│   ├── types/       # types shared by features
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

## External APIs

The app's own API is tRPC. ky (`http` in `lib/http.ts`) is only for APIs outside the app, and there is none yet. Add each one as `services/<entity>/`:

```
services/<entity>/
├── index.ts
├── endpoints.ts      # the entity's paths, shared by requests and mocks
├── requests.ts       # pure functions on `http.extend({ prefix })`, each response parsed by its schema
├── query-keys.ts
├── types.ts
├── schemas/
├── mocks/
│   ├── factories.ts  # fake responses
│   └── handlers.ts   # MSW handlers, listed in src/mocks/handlers/index.ts
└── hooks/
    ├── queries/
    └── mutations/
```

`http` takes `NEXT_PUBLIC_API_URL` (default `/api`) as its prefix. A server call (from a tRPC procedure, say) needs an absolute prefix.

### Mocks

With `NEXT_PUBLIC_API_MOCKING=on`, `MockProvider` starts the MSW worker (`src/mocks/browser.ts`) with the handlers of `src/mocks/handlers/`, and a browser call made through `http` waits until it answers (`waitForMocks()` in `src/mocks/ready.ts`). If the worker hasn't answered in 10 s, the call goes on without it, with a console warning. The page itself renders as usual, so server redirects keep their status. A `fetch` of your own would have to wait too. Calls made by the server aren't mocked. A production build ignores the variable and ships no worker code.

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

- **Client Components:** `useTRPC()` from `@/lib/trpc` with TanStack Query, e.g. `useQuery(trpc.<router>.<procedure>.queryOptions(input))`. The link (`lib/trpcLink.ts`) sends a relative URL in the browser and an absolute one on the server (`lib/trpcUrl.ts`, from `readAppUrl()` of `@/config`).
- **Server Components and actions:** `const caller = await getCaller()` from `@/server/trpc/getCaller`, then `await caller.<router>.<procedure>(input)`. It runs the same procedure and checks with the session of the request, with no HTTP call. A failed call is logged like one over HTTP, and an error that wraps another is thrown with only the message a client would get, so Next.js never logs the original. The dashboard reads `user.me` this way. Protected queries on the server go through `getCaller()`: the server-side client (`useTRPC()` rendered on the server) sends no cookie, so a `protectedProcedure` answers it `UNAUTHORIZED`.

A procedure returns only the fields it names, as `user.me` does with `id`, `name`, `email` and `image` of the signed-in user.

### Errors

An `INTERNAL_SERVER_ERROR` (500) reaches the client with the message `Internal server error`, no stack and no field list; every other code keeps the message its author wrote. tRPC gives an error created with a `cause` and no `message` the cause's one, which can hold a URL, a key or a query, so the client gets the code's generic one instead (`Bad gateway`), even when the author copied it (`message: cause.message`): write a message of your own to keep one. The input's validation error is the exception. `onError` (`server/trpc/logTrpcError.ts`) logs each failed call as one JSON object, with its type, path (cut to 100 characters), code and error class, plus, for a 500, 502, 503 or 504, the stack frames and the external status and error code when the cause chain has them. It leaves out the message, the input and the headers, which can hold secrets or user data. Only the first 10 warnings and the first 10 errors of a request are logged, the last one of each marked `truncated`, so a batch URL of thousands of unknown paths writes 10 lines.

---

## Retries

One layer per path (`lib/retry.ts`):

| Call                                       | Retried by  | What                                                 |
| ------------------------------------------ | ----------- | ---------------------------------------------------- |
| tRPC query                                 | React Query | at most 2 times, after `Retry-After` or 1 s, 2 s     |
| GET to an external API (`http`)            | ky          | at most 2 times, after `Retry-After` or 0.3 s, 0.6 s |
| Mutation, `POST`, `PUT`, `PATCH`, `DELETE` | nobody      | sent once                                            |

For a tRPC query, a response cut while its body is read is a network failure too. Both retry only on a network failure and 408, 429, 500, 502, 503 and 504, and wait at most 5 s of `Retry-After`. A ky timeout is not retried.

So that no request is retried twice over:

- React Query retries only tRPC errors. A query whose `queryFn` calls `http` is retried by ky alone: 3 requests, not 9.
- When a procedure fails because its own `http` call did, even with that error wrapped as the `cause` of others, the error carries `externalCallFailed`, and the client doesn't retry it.
- Each call of a batched tRPC response has its own status, and only the failed ones are sent again.
- An answer that isn't tRPC's (a gateway's HTML page or JSON message) is told apart by its shape and retried by its status.

---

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

| Type                  | Tool                  | Location                                                     |
| --------------------- | --------------------- | ------------------------------------------------------------ |
| Server / cache        | TanStack Query / tRPC | `useTRPC()`, or `services/<entity>/hooks/` for external APIs |
| Global client-side    | Zustand               | `features/shared/store/`                                     |
| Feature-scoped global | Zustand slice         | `features/<feature>/store/`                                  |
| Local component       | `useState`            | inline                                                       |
| Local persisted       | `useLocalStorage`     | `features/shared/hooks/`                                     |

---

## Lib (Singletons)

| File                    | Exports                                    | Usage                                             |
| ----------------------- | ------------------------------------------ | ------------------------------------------------- |
| `lib/http.ts`           | `http` (ky)                                | Client for external APIs                          |
| `lib/leaveSession.ts`   | `leaveSession`                             | Signs out and clears what the tab holds           |
| `lib/retry.ts`          | retry policy, `TransportError`             | What is retried, how often and after how long     |
| `lib/trpcLink.ts`       | `buildTrpcLink`                            | The batch link to `/api/trpc`                     |
| `lib/trpcUrl.ts`        | `trpcUrl`                                  | Relative in the browser, absolute on the server   |
| `lib/getQueryClient.ts` | `getQueryClient`                           | TanStack Query client (per request on the server) |
| `lib/trpc.ts`           | `TRPCProvider`, `useTRPC`, `useTRPCClient` | tRPC client for TanStack Query                    |
| `lib/dayjs.ts`          | `dayjs` (default)                          | dayjs with the `pt-br` locale and its plugins     |
| `lib/utils.ts`          | `cn`                                       | Tailwind class merge                              |

---

## Config

Environment variables are validated with Zod in `src/config/client.ts` (`AppConfig`, safe for the browser, via `@/config`) and `src/config/server.ts` (`getServerConfig()`, server only, via `@/config/server`).

```typescript
import { AppConfig } from "@/config";
import { getServerConfig } from "@/config/server";
```

The client module reads each `NEXT_PUBLIC_*` variable by its full name so Next.js can inline it. The server module imports `server-only`, so importing it from a Client Component fails the build. The database variables, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are required; the GitHub keys are optional. The full list is in `docs/conventions.md` and `.env.example`.

`next build` needs none of them, so no module reads the environment when it is imported: `getServerConfig()` parses it on the first call, and whatever needs it is created on the first call too (`getDb()`, `getAuth()`). Never call one at module level. A production server still refuses to start on an invalid environment: `src/instrumentation.ts`, which Next.js runs when a server starts and never during a build, calls `refuseStartWithInvalidEnv()` (`src/config/startup.ts`), which names the variables, prints no value and exits with 1. It exits instead of throwing because Next.js only logs what `register()` throws and keeps serving 500s. In `pnpm dev` the error shows on the first request that reads the environment.

`src/config/database.ts` is the only place the database URL is built, with the user and password encoded. It imports nothing, so `prisma.config.ts` uses it too; without the `DB_*` variables the Prisma config has no datasource, which is enough for `prisma generate`.

---

## Security headers

`headers()` in `next.config.ts` sends these with every response, pages, API routes and static files alike, except the redirects Next.js itself sends to clean up slashes (`/dashboard/`, `//sign-in`), and `poweredByHeader: false` drops `X-Powered-By`:

| Header                      | Value                                                        |
| --------------------------- | ------------------------------------------------------------ |
| `X-Content-Type-Options`    | `nosniff`                                                    |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`                            |
| `Permissions-Policy`        | camera, microphone and geolocation off                       |
| `Content-Security-Policy`   | `frame-ancestors 'none'; base-uri 'self'; object-src 'none'` |
| `Strict-Transport-Security` | `max-age=31536000`, in a production build only               |

The policy does not restrict scripts. A useful `script-src` needs a nonce for the inline scripts of Next.js, which makes every page render per request; an app that needs it adds it in `proxy.ts`, as `node_modules/next/dist/docs/app/guides/content-security-policy.md` describes. There is no `form-action` either: browsers apply it to redirects too, so it would stop the form that signs in without JavaScript from reaching GitHub. An app that uses the camera, the microphone or the location allows it in `Permissions-Policy`.

---

## Auth

[Better Auth](https://www.better-auth.com) with the Prisma adapter, GitHub as the only provider, and sessions stored in the database (`Session` table). A session lasts 7 days and is renewed once a day while in use (`SESSION_LIFETIME` in `config.ts`). The cookie holds a signed session token; every check reads the session from the database, so signing out or deleting a user ends the session at once.

| Piece                                     | Role                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/server/auth/config.ts`               | `buildAuthOptions()`: providers, secret, base URL and session lifetime; `isGitHubConfigured()`. Imports nothing server-only, so test fixtures build the same rules on their own database                                                                                                                                                      |
| `src/server/auth/index.ts`                | `getAuth()` (the instance, with `nextCookies()` last), `isGitHubSignInOffered()`, and `getSession()` / `requireSession()` built by `buildSessionHelpers()` in `session.ts`: `getSession()` reads the session once per render (React `cache`), `requireSession()` redirects to `/sign-in` without one, with the way back to the page asked for |
| `src/server/auth/actions.ts`              | Server actions that wrap the flows of `flows.ts` (`buildAuthFlows()`): `signInWithGitHub` (starts OAuth, back to the form's `callbackUrl` or `/`; back to `/sign-in` when GitHub isn't configured) and `signOut` (back to `/sign-in`, for a page whose JavaScript isn't running)                                                              |
| `src/server/auth/callbackUrl.ts`          | `safeCallbackUrl()`, the one check of where signing in may lead, and `signInPath()`, the sign-in link with the way back (see "Coming back after signing in")                                                                                                                                                                                  |
| `src/app/api/auth/[...all]/route.ts`      | Better Auth's HTTP API under `/api/auth` (OAuth callback, `get-session`, `sign-out`)                                                                                                                                                                                                                                                          |
| `src/proxy.ts`                            | Redirects a request to `/dashboard` or below it without a session cookie to `/sign-in`, with the way back, and tells `requireSession()` which page was asked for. It only checks that the cookie exists (`getSessionCookie`), without a database read, so it is fast but can be fooled by a stale or forged cookie                            |
| `src/app/(app)/dashboard/`                | `layout.tsx` and `page.tsx` both call `requireSession()`. The layout alone isn't enough: a page renders and runs alongside its layout, so a page that skips the check leaks its output and runs its server code even when the layout redirects                                                                                                |
| `protectedProcedure` (`src/server/trpc/`) | The real check for the API: `createContext` (built by `buildCreateContext({ auth, db })`) reads the session from the request's cookie; without one the call fails with `UNAUTHORIZED`                                                                                                                                                         |

The rule: **every protected page, server action and data access calls `requireSession()`** (or reads `ctx.session` through `protectedProcedure`). The proxy and a layout only redirect early; neither one protects what renders or runs below it. A new protected area adds its route to `config.matcher` in `proxy.ts`, as `/<area>/:path*` (the area and everything below it, not `/<area>x`), and calls `requireSession()` in its layout and in each of its pages, actions and data functions. `src/app/protected-pages.spec.ts` fails when a page the matcher covers doesn't call it. The matcher is the only list of protected routes: Next.js reads it at build time, so it stays a literal, and the proxy protects whatever it matches.

GitHub sign-in is enabled only when `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` are set; until then the sign-in page shows a note instead of the button (it renders per request, so the keys are read at runtime); the OAuth app's callback URL is `<BETTER_AUTH_URL>/api/auth/callback/github`. Add a provider in `buildAuthOptions()` and a server action next to `signInWithGitHub`.

### Coming back after signing in

A visitor sent to sign-in goes back to the page they asked for, query string included, through `/sign-in?callbackUrl=<path>`. The proxy adds it when there is no session cookie. When the cookie is there but the session isn't valid, `requireSession()` does: a layout or a page can't read the URL, so the proxy passes it on in the `x-requested-path` header, over any value the browser sent. The sign-in form posts it to `signInWithGitHub`, and Better Auth keeps it with the OAuth state until GitHub answers.

Anyone can write a `callbackUrl`, so `safeCallbackUrl()` checks it wherever it is used for a redirect, not only when the link is built. It resolves the value against a fixed origin and returns the normalized path, or `/` when the value:

- isn't a single string, doesn't start with `/` or is longer than 2,000 characters;
- leads to another origin (`https://…`, `//…`, `/\…`), or has a path that could be read that way once decoded, however many times it was encoded (`/%2F%2F…`, `/%255C…`, `/.//…`);
- has a control character, or a path that doesn't decode;
- is `/sign-in` or under `/api`.

The action needs this check even with Better Auth's: Better Auth compares `callbackURL` with `trustedOrigins` only on requests to `/api/auth`, not when the server calls `auth.api`. Leave its check on, and pass any new redirect through `safeCallbackUrl()`.

### Signing out

`SignOutForm` (`src/components/SignOutForm/`) calls `leaveSession()` (`src/lib/leaveSession.ts`): it ends the session at `/api/auth/sign-out`, empties the React Query cache and loads `/sign-in` as a new page. Use it for every sign-out button, since a redirect from a server action alone keeps the tab's memory. The next user of the same tab doesn't see the previous one's data:

| Case                                        | Why                                                                                                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cached queries                              | The cache is emptied once the session has ended                                                                                                                     |
| A query in flight                           | Its answer is dropped, whether it arrives before or after the cache is emptied                                                                                      |
| Stores, late mutations, Next.js's own cache | The full page load drops the tab's memory                                                                                                                           |
| Going back in the history                   | The page is asked for again, without a session; any page of the app that the browser kept frozen loads again when it is shown (`reloadWhenThawed()` in `Providers`) |
| JavaScript off, or not running yet          | The form posts the `signOut` action, which answers with a redirect, also a full page load                                                                           |

Not covered:

- Other tabs of the same browser keep what they show until they load or ask for data again, when they get `UNAUTHORIZED` or sign-in.
- A frozen page loads again only once its JavaScript has run, so the browser shows it as it was left for a moment. This also happens to a user who didn't sign out, who loses the unsaved input of its forms.
- A session that ends without the button (it expires, or its user is deleted) leaves the cache as it is until the next page load. Signing in through GitHub is one.
- What the app itself saves in the browser (`useLocalStorage`) stays: clear personal data there yourself.
- If the sign-out request fails, the user stays signed in and nothing is cleared. The error reaches the nearest error boundary, `src/app/error.tsx`, whose screen takes the place of the page.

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
