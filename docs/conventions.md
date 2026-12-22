# Conventions

Patterns to ensure consistency across contributors.

Stack: React 19 + Next.js 16 + TanStack Query + tRPC + Zustand + Zod + react-hook-form + ky + Tailwind CSS 4 + shadcn/ui

---

## Folder Structure

```
src/
├── app/                    # Next.js App Router (pages, layouts, API routes)
├── instrumentation.ts      # Next.js start hook: refuses an invalid production environment
├── proxy.ts                # Next.js proxy: session-cookie check for protected routes
├── components/
│   ├── ui/                 # shadcn/ui primitives on Base UI — kebab-case, no own folder
│   └── <ComponentName>/    # shared components — PascalCase folder + barrel
├── config/                 # validated env vars (client.ts, server.ts)
├── features/
│   ├── shared/             # cross-feature code (components, hooks, schemas, store, types, utils)
│   └── <feature>/          # mandatory scaffold (see Feature Scaffold below)
├── lib/                    # ai.ts, dayjs.ts, flags.ts, getQueryClient.ts, http.ts, leaveSession.ts, retry.ts, trpc*.ts, utils.ts
├── mocks/                  # MSW worker and the list of service handlers
├── providers/              # global React providers composed into <Providers>
├── server/                 # server-only: tRPC, Prisma, Better Auth
├── services/               # external APIs only: requests + hooks per entity (created with the first one)
├── styles/                 # index.css + CSS variables
├── types/                  # ambient declarations (css.d.ts)
└── tests/                  # e2e/ journeys, fixtures/ and the test database setup (specs sit next to their source)
```

`components.json` uses the shadcn style `base-nova`, so `pnpm exec shadcn add <component>` writes a Base UI component into `src/components/ui/`.

Project docs live in `docs/` at the repository root.

---

## Naming

| Context                | Pattern                                                                               | Example                                        |
| ---------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Components / Pages     | PascalCase                                                                            | `FleetListPage`, `DataTable`                   |
| Next.js route files    | `page.tsx`, `layout.tsx`, `route.ts`                                                  | `src/app/(app)/dashboard/page.tsx`             |
| Hooks                  | `use<Action><Entity>`                                                                 | `useGetUsers`, `useZodForm`                    |
| API requests           | camelCase verb+noun                                                                   | `getUsers`, `createUser`                       |
| Variables              | camelCase                                                                             | `pageCount`, `isLoading`                       |
| Constants              | UPPER_SNAKE_CASE                                                                      | `PAGE_SIZE`, `API_URL`                         |
| Schema files           | `<entity>.schema.ts` in a service's `schemas/`; a topic name in `features/*/schemas/` | `user.schema.ts`, `primitives.ts`              |
| Service files          | role names (`docs/standards.md`, "Naming")                                            | `requests.ts`, `endpoints.ts`, `query-keys.ts` |
| Shared utils           | camelCase, one function per file                                                      | `toBRL.ts`, `cpfRegexp.ts`                     |
| Lib and server modules | named after the export, or a role name                                                | `getQueryClient.ts`, `session.ts`              |
| UI components          | kebab-case (shadcn)                                                                   | `button.tsx`                                   |
| Tests                  | `<file>.spec.ts`, `<file>.db.spec.ts`, `<area>.e2e.ts`                                | `proxy.spec.ts`, `auth.e2e.ts`                 |

### Files and folders

The names in every stack are in `docs/standards.md`, "Naming". Here a file is named after what it exports, in its case; route folders and route files are kebab-case, since they become URLs; generated code keeps the generator's names. Biome's `useFilenamingConvention` checks the case of each file, with one override per folder in `biome.json` on top of the shared kebab-case default. It doesn't check folders or whether a name matches its export: review does.

| Folder                                                                                | Convention                                                                                                                        | Example                                                                        | Biome                   |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------- |
| root, `standards/`                                                                    | kebab-case                                                                                                                        | `next.config.ts`, `playwright.config.ts`, `vitest.setup.ts`                    | kebab-case (shared)     |
| `src/app/`                                                                            | Next.js's reserved file names; route folders kebab-case, with `(group)`, `[param]` and `[...param]`                               | `(auth)/sign-in/page.tsx`, `api/auth/[...all]/route.ts`, `layout.tsx`          | kebab-case              |
| `src/components/ui/`                                                                  | as `shadcn add` writes them                                                                                                       | `button.tsx`                                                                   | kebab-case              |
| `src/features/`, `src/providers/`, `src/components/<Name>/`                           | folder per unit, the file named after its export; utils one function per file                                                     | `HomePage/HomePage.tsx`, `useZodForm/useZodForm.ts`, `parseCents.ts`           | camelCase or PascalCase |
| `src/services/<entity>/`                                                              | role files, hooks named after their export, `schemas/<entity>.schema.ts`                                                          | `requests.ts`, `useGetUsers/useGetUsers.ts`, `user.schema.ts`                  | camelCase or PascalCase |
| `src/services/<entity>/query-keys.ts`                                                 | a role name in kebab-case                                                                                                         | `query-keys.ts`                                                                | kebab-case              |
| `src/lib/`, `src/server/`, `src/config/`, `src/mocks/`, `src/types/`, files in `src/` | named after the export, or a role name; Next.js's `proxy.ts` and `instrumentation.ts`                                             | `getQueryClient.ts`, `session.ts`, `css.d.ts`, `proxy.ts`                      | camelCase or PascalCase |
| `src/tests/`                                                                          | role names and fixtures by topic; journeys `e2e/<area>.e2e.ts`; specs `<file>.spec.ts` and `<file>.db.spec.ts` next to the source | `fixtures/auth.ts`, `e2e/auth.e2e.ts`, `config.db.spec.ts`                     | camelCase or PascalCase |
| `src/app/**/_components/`                                                             | private folders of a route, named after their export                                                                              | `(app)/dashboard/_components/UserCard.tsx`                                     | camelCase or PascalCase |
| `src/tests/**/global-setup.ts`, `src/tests/setup-*.ts`, `src/tests/e2e/*.e2e.ts`      | the test runners' setup files and the journeys                                                                                    | `global-setup.ts`, `setup-db.ts`, `sign-in.e2e.ts`                             | kebab-case              |
| `src/features/shared/hooks/use-*.ts`                                                  | hooks `shadcn add` writes there (`components.json`)                                                                               | `use-mobile.ts`                                                                | kebab-case              |
| `src/instrumentation-client.ts`, `src/mdx-components.tsx`                             | Next.js's reserved file names with a dash                                                                                         | `instrumentation-client.ts`                                                    | kebab-case              |
| `src/server/db/generated/`, `next-env.d.ts`                                           | as Prisma and Next.js write them                                                                                                  | gitignored, so Biome skips them                                                | none                    |
| folders                                                                               | kebab-case; a unit's folder is named like the unit                                                                                | `features/home/`, `services/users/hooks/queries/`, `HomePage/`, `useGetUsers/` | not checked             |

---

## Folder Pattern

All components, pages, hooks and providers use the folder-per-unit pattern. The exceptions are the shadcn/ui primitives in `src/components/ui/` and the App Router files in `src/app/`:

```
UnitName/
  UnitName.tsx   ← implementation
  index.ts       ← re-exports the named export
```

| Location                         | Example                                                           |
| -------------------------------- | ----------------------------------------------------------------- |
| `features/<name>/components/`    | `Hero/Hero.tsx` + `Hero/index.ts`                                 |
| `features/<name>/pages/`         | `HomePage/HomePage.tsx` + `HomePage/index.ts`                     |
| `features/<name>/hooks/`         | `useCounter/useCounter.ts` + `useCounter/index.ts`                |
| `features/shared/hooks/`         | `useLocalStorage/useLocalStorage.ts` + `useLocalStorage/index.ts` |
| `services/<name>/hooks/queries/` | `useGetUser/useGetUser.ts` + `useGetUser/index.ts`                |
| `providers/`                     | `QueryProvider/QueryProvider.tsx` + `QueryProvider/index.ts`      |

---

## Feature Scaffold

Every feature **must** contain all 6 folders. Create empty `index.ts` if unused:

```
features/<feature>/
├── pages/
│   ├── <PageName>/
│   │   ├── <PageName>.tsx
│   │   └── index.ts
│   └── index.ts
├── components/
│   └── <ComponentName>/
│       ├── <ComponentName>.tsx
│       └── index.ts
├── hooks/
│   └── <HookName>/
│       ├── <HookName>.ts
│       └── index.ts
├── schemas/
│   └── index.ts
├── types/
│   └── index.ts
├── store/
│   └── index.ts
└── index.ts
```

Barrel in `features/<name>/index.ts`:

```typescript
export * from "./components";
export * from "./pages";
export * from "./hooks";
export * from "./schemas";
export * from "./store";
export * from "./types";
```

---

## Imports

The one alias is `@/*`, which is `src/*` (`docs/standards.md`, "Imports"): `@/lib/http`, `@/features/home`, `@/config/server`, `@/server/auth`. A file imports a sibling or a barrel with `./`; `../` is an error, and so is a per-folder alias such as `@lib` or `@features`.

---

## Rules

- Import through `@/*`; `./` only for a sibling file or a barrel; never `../`
- Never import internals of a feature: `@/features/home` ✅, `@/features/home/components/Hero` ❌
- `services/requests.ts` must be pure functions (no React hooks)
- `"use client"` only where strictly needed (hooks, event handlers, browser APIs)
- Forms: always `useZodForm` — never bare `useForm`
- Types inferred from Zod schemas: `z.infer<typeof schema>`
- Server-only code lives in `src/server/` — never import in client components
- Arrow functions only — no `function` declarations (exceptions: `export default function` in Next.js pages and layouts, which ESLint's `func-style` allows; shadcn/ui primitives in `src/components/ui/` and `src/lib/utils.ts`)
- Tests follow [docs/testing.md](testing.md): `<file>.spec.ts` next to the source, journeys in `src/tests/e2e/<area>.e2e.ts`
- Global React providers go in `src/providers/`, each following the folder-per-unit pattern
- Prefer one object parameter once a function takes two or more arguments, except a signature a framework or well-known API fixes (`useLocalStorage(key, initialValue)`, query callbacks) and a value followed by an options object (`toBRL(value, options)`); see `docs/standards.md`, "Functions"

---

## Hooks

### Feature hooks (`features/<feature>/hooks/`)

UI/logic only — no API calls.

### Shared hooks (`features/shared/hooks/`)

Folder-per-unit, same as all other hooks. Re-exported via `@/features/shared`.

### External API hooks (`services/<entity>/hooks/`)

| Operation   | Folder       | Pattern             | Example         |
| ----------- | ------------ | ------------------- | --------------- |
| Fetch list  | `queries/`   | `useGet<Entities>`  | `useGetUsers`   |
| Fetch by id | `queries/`   | `useGet<Entity>`    | `useGetUser`    |
| Create      | `mutations/` | `useCreate<Entity>` | `useCreateUser` |
| Update      | `mutations/` | `useUpdate<Entity>` | `useUpdateUser` |
| Delete      | `mutations/` | `useDelete<Entity>` | `useDeleteUser` |

Use tRPC for internal fullstack type-safe calls: `const trpc = useTRPC()`, then pass `trpc.<router>.<procedure>.queryOptions()` / `.mutationOptions()` to TanStack Query's `useQuery` / `useMutation`.

---

## Services Hooks Structure

```
src/services/<name>/hooks/
  queries/
    <useHookName>/
      <useHookName>.ts
      index.ts
    index.ts
  mutations/
    <useHookName>/
      <useHookName>.ts
      index.ts
    index.ts
  index.ts
```

---

## State

| Type                  | Tool                                       | Location                                  |
| --------------------- | ------------------------------------------ | ----------------------------------------- |
| Server (cache)        | TanStack Query / tRPC                      | `services/<entity>/hooks/` or `useTRPC()` |
| Global client         | Zustand `useAppStore`                      | `features/shared/store/`                  |
| Feature-scoped global | Zustand slice                              | `features/<feature>/store/`               |
| Local simple          | `useState`                                 | inline in component                       |
| Local persisted       | `useLocalStorage` from `@/features/shared` | inline or dedicated hook                  |

---

## HTTP Client

`http` instance exported from `@/lib/http` (ky), for external APIs only; the app's own API is tRPC. Never import ky to make a request of your own; give each API its prefix with `http.extend({ prefix })`. Retries: `docs/architecture.md`, "Retries".

---

## Tests

The standard is [docs/testing.md](testing.md): which code gets a test, file names, titles, shape, determinism and coverage. In short:

```
src/
├── config/
│   ├── server.ts
│   └── server.spec.ts      # rule test, next to its source
└── tests/
    ├── e2e/
    │   ├── app.ts          # app fixture: fixed clock, no network, fails on console errors
    │   ├── auth.e2e.ts     # one journey file per area, flat
    │   ├── routes.e2e.ts
    │   └── global-setup.ts # the journeys' database
    ├── fixtures/           # builders and fake data shared by tests
    ├── database.ts         # creates, migrates and drops test databases
    ├── global-setup.ts     # the `db` project's database
    └── setup-db.ts         # empties the tables before each `db` file
```

| Rule       | Detail                                                                                |
| ---------- | ------------------------------------------------------------------------------------- |
| Unit tests | `<file>.spec.ts` next to the source, only for the sensitive list                      |
| Database   | `<file>.db.spec.ts` next to the router or schema, on a test database                  |
| Journeys   | `src/tests/e2e/<area>.e2e.ts`, importing `test` and `expect` from the app fixture     |
| Titles     | `test(...)`, never `it`; English, lowercase, "<result> when <condition>"              |
| Imports    | `@/*`; `./` for a sibling or a barrel; never `../`                                    |
| Runners    | Vitest (`pnpm test`; `*.db.spec.ts` in `pnpm test:e2e`), Playwright (`pnpm test:e2e`) |

---

## Environment Variables

Validated with Zod in two modules:

- `src/config/client.ts`: `AppConfig`, safe for the browser. Import it via `@/config`. Next.js inlines `NEXT_PUBLIC_*` only when each one is read by its full name (`process.env.NEXT_PUBLIC_API_URL`), so list new public variables one by one there; never pass `process.env` as a whole.
- `src/config/appUrl.ts`: `readAppUrl()`, the server's `BETTER_AUTH_URL` for code the browser also imports (the tRPC link). Import it via `@/config`; in the browser it is `undefined`.
- `src/config/server.ts`: `getServerConfig()`, which imports `server-only`. Import it via `@/config/server` from server code only, and call it inside a function: `next build` imports every module and has no environment.

```typescript
import { AppConfig } from "@/config";
import { getServerConfig } from "@/config/server";
```

| Value                                                        | Env var                                                   | Usage                                                                     |
| ------------------------------------------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| `AppConfig.API_URL`                                          | `NEXT_PUBLIC_API_URL`                                     | External API base URL (default: `/api`)                                   |
| `AppConfig.API_MOCKING`                                      | `NEXT_PUBLIC_API_MOCKING`                                 | `on` mocks external APIs with MSW; never in a production build            |
| `readAppUrl()`                                               | `BETTER_AUTH_URL`                                         | Where the tRPC link calls on the server                                   |
| `getServerConfig().NODE_ENV`                                 | `NODE_ENV`                                                | `development` (default), `production` or `test`                           |
| `getServerConfig().DATABASE_URL`                             | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Postgres connection, built from the five by `database.ts` (required)      |
| `getServerConfig().BETTER_AUTH_SECRET`                       | `BETTER_AUTH_SECRET`                                      | Signs the session cookie (required, 32+ chars)                            |
| `getServerConfig().BETTER_AUTH_URL`                          | `BETTER_AUTH_URL`                                         | Public URL of the app (required)                                          |
| `getServerConfig().GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `GITHUB_CLIENT_*`                                         | GitHub OAuth app; sign-in is off until both are set                       |
| `getServerConfig().OPENAI_API_KEY`                           | `OPENAI_API_KEY`                                          | OpenAI key (Vercel AI SDK, server only; optional)                         |
| none (the Flags SDK reads it)                                | `FLAGS_SECRET`                                            | Flags SDK secret (optional; validated by the server schema, not returned) |

The server values are required at run time, not to build: a production server with an invalid environment refuses to start (`docs/architecture.md`, "Config").

`.env.example` lists them all.

Never read `process.env` directly in client code.

---

## Framework-specific (Next.js)

- **Routing:** App Router in `src/app/`; route groups `(app)/`, `(auth)/`
- **Pages:** thin `src/app/**/page.tsx` files import from `@/features/<name>` (`/` does; the dashboard and auth pages still hold their markup)
- **Proxy:** `src/proxy.ts` (Next.js 16's `proxy`, formerly `middleware`) redirects the routes of its matcher without a session cookie; pages still call `requireSession()`
- **RSC:** default Server Component; add `"use client"` only for hooks, events, browser APIs, Zustand, TanStack Query
- **Server:** tRPC routers in `src/server/trpc/routers/`; Prisma in `src/server/db/`
- **ESLint exceptions:** `func-style` off for `src/components/ui/**` and `src/lib/utils.ts`; pages and layouts need no exception, since `func-style` allows `export default function`
