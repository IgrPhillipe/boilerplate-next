# Conventions

Patterns to ensure consistency across contributors.

Stack: React 19 + Next.js 16 + TanStack Query + tRPC + Zustand + Zod + react-hook-form + ky + Tailwind CSS 4 + shadcn/ui

---

## Folder Structure

```
app/                        # Next.js App Router (pages, layouts, API routes)
src/
├── components/
│   └── ui/                 # shadcn/Radix primitives — kebab-case, no own folder
│   └── <ComponentName>/    # shared components — PascalCase folder + barrel
├── config/                 # validated env vars (client.ts, server.ts)
├── features/
│   ├── shared/             # cross-feature utilities (hooks, schemas, store, types)
│   └── <feature>/          # mandatory scaffold (see Feature Scaffold below)
├── lib/                    # http.ts, query-client.ts, trpc.ts, ai.ts, utils.ts
├── providers/              # global React providers composed into <Providers>
├── server/                 # server-only: tRPC, Prisma, Better Auth
├── services/               # API requests + hooks, organized per entity
├── styles/                 # index.css + CSS variables
└── tests/                  # e2e/ journeys and fixtures/ (specs sit next to their source)
```

Project docs live in `docs/` at the repository root.

---

## Naming

| Context            | Pattern                   | Example                        |
| ------------------ | ------------------------- | ------------------------------ |
| Components / Pages | PascalCase                | `FleetListPage`, `DataTable`   |
| Next.js page files | `page.tsx`                | `app/(app)/dashboard/page.tsx` |
| Hooks              | `use<Action><Entity>`     | `useGetUsers`, `useZodForm`    |
| API requests       | camelCase verb+noun       | `getUsers`, `createUser`       |
| Variables          | camelCase                 | `pageCount`, `isLoading`       |
| Constants          | UPPER_SNAKE_CASE          | `PAGE_SIZE`, `API_URL`         |
| Schema files       | kebab-case + `-schema.ts` | `vehicle-schema.ts`            |
| Service files      | kebab-case                | `query-keys.ts`, `requests.ts` |
| UI components      | kebab-case (shadcn)       | `button.tsx`                   |

---

## Folder Pattern

All components, pages, and hooks use the folder-per-unit pattern — no exceptions:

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

## Path Aliases

Between modules, import through the `@/*` alias. A `./` import is fine for a sibling file or a barrel; `../` is forbidden.

| Alias                  | Resolves to        |
| ---------------------- | ------------------ |
| `@/*`                  | `src/*`            |
| `@components/*`        | `src/components/*` |
| `@features/*`          | `src/features/*`   |
| `@config`, `@config/*` | `src/config`       |
| `@lib/*`               | `src/lib/*`        |
| `@services/*`          | `src/services/*`   |
| `@providers/*`         | `src/providers/*`  |
| `@styles/*`            | `src/styles/*`     |
| `@assets/*`            | `src/assets/*`     |
| `@server/*`            | `src/server/*`     |

---

## Rules

- Between modules, use `@` aliases; `./` only for a sibling file or a barrel; never `../`
- Never import internals of a feature: `@features/home` ✅, `@features/home/components/Hero` ❌
- `services/requests.ts` must be pure functions (no React hooks)
- `"use client"` only where strictly needed (hooks, event handlers, browser APIs)
- Forms: always `useZodForm` — never bare `useForm`
- Types inferred from Zod schemas: `z.infer<typeof schema>`
- Server-only code lives in `src/server/` — never import in client components
- Arrow functions only — no `function` declarations (exceptions: Next.js page/layout exports; shadcn/ui primitives in `src/components/ui/` and `src/lib/utils.ts`)
- Tests follow [docs/testing.md](testing.md): `<file>.spec.ts` next to the source, journeys in `src/tests/e2e/<area>.e2e.ts`
- Global React providers go in `src/providers/`, each following the folder-per-unit pattern
- Prefer one object parameter once a function takes two or more arguments, except a signature a framework or well-known API fixes (`useLocalStorage(key, initialValue)`, query callbacks) and a value followed by an options object (`toBRL(value, options)`); see `docs/standards.md`, "Functions"

---

## Hooks

### Feature hooks (`features/<feature>/hooks/`)

UI/logic only — no API calls.

### Shared hooks (`features/shared/hooks/`)

Folder-per-unit, same as all other hooks. Re-exported via `@features/shared`.

### API hooks (`services/<entity>/hooks/`)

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

| Type                  | Tool                                      | Location                                  |
| --------------------- | ----------------------------------------- | ----------------------------------------- |
| Server (cache)        | TanStack Query / tRPC                     | `services/<entity>/hooks/` or `useTRPC()` |
| Global client         | Zustand `useAppStore`                     | `features/shared/store/`                  |
| Feature-scoped global | Zustand slice                             | `features/<feature>/store/`               |
| Local simple          | `useState`                                | inline in component                       |
| Local persisted       | `useLocalStorage` from `@features/shared` | inline or dedicated hook                  |

---

## HTTP Client

`http` instance exported from `@lib/http` (ky). Never import ky directly.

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
    │   └── routes.e2e.ts
    └── fixtures/           # builders and fake data shared by tests
```

| Rule       | Detail                                                                            |
| ---------- | --------------------------------------------------------------------------------- |
| Unit tests | `<file>.spec.ts` next to the source, only for the sensitive list                  |
| Journeys   | `src/tests/e2e/<area>.e2e.ts`, importing `test` and `expect` from the app fixture |
| Titles     | `test(...)`, never `it`; English, lowercase, "<result> when <condition>"          |
| Imports    | `@/*` between modules; `./` for a sibling or a barrel; never `../`                |
| Runners    | Vitest (`pnpm test`), Playwright (`pnpm test:e2e`)                                |

---

## Environment Variables

Validated with Zod in two modules:

- `src/config/client.ts`: `AppConfig`, safe for the browser. Import it via `@config`. Next.js inlines `NEXT_PUBLIC_*` only when each one is read by its full name (`process.env.NEXT_PUBLIC_API_URL`), so list new public variables one by one there; never pass `process.env` as a whole.
- `src/config/server.ts`: `ServerConfig`, which imports `server-only`. Import it via `@config/server` from server code only.

```typescript
import { AppConfig } from "@config";
import { ServerConfig } from "@config/server";
```

| Constant                                                | Env var               | Usage                                               |
| ------------------------------------------------------- | --------------------- | --------------------------------------------------- |
| `AppConfig.API_URL`                                     | `NEXT_PUBLIC_API_URL` | API base URL (default: `/api`)                      |
| `ServerConfig.DATABASE_URL`                             | `DB_*`                | Postgres connection (required)                      |
| `ServerConfig.BETTER_AUTH_SECRET`                       | `BETTER_AUTH_SECRET`  | Signs the session cookie (required, 32+ chars)      |
| `ServerConfig.BETTER_AUTH_URL`                          | `BETTER_AUTH_URL`     | Public URL of the app (required)                    |
| `ServerConfig.GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `GITHUB_CLIENT_*`     | GitHub OAuth app; sign-in is off until both are set |
| `ServerConfig.OPENAI_API_KEY`                           | `OPENAI_API_KEY`      | OpenAI key (Vercel AI SDK, server only)             |
| none (the Flags SDK reads it)                           | `FLAGS_SECRET`        | Flags SDK secret (optional)                         |

Never read `process.env` directly in client code.

---

## Framework-specific (Next.js)

- **Routing:** App Router in `app/`; route groups `(app)/`, `(auth)/`
- **Pages:** thin `app/**/page.tsx` files import from `@features/<name>`
- **RSC:** default Server Component; add `"use client"` only for hooks, events, browser APIs, Zustand, TanStack Query
- **Server:** tRPC routers in `src/server/trpc/routers/`; Prisma in `src/server/db/`
- **ESLint exceptions:** `func-style` off for `src/components/ui/**`, `src/lib/utils.ts`, `app/**/page.tsx`, `app/**/layout.tsx`
