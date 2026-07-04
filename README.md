# boilerplate-next

Next.js 15 fullstack boilerplate. Opinionated stack, conventions documented, ready to extend.

**Stack:** Next.js 15 · React 19 · TypeScript 6 · tRPC · TanStack Query 5 · Prisma · next-auth · Zustand · Zod · React Hook Form · ky · Tailwind CSS 4 · shadcn/ui · Vercel AI SDK

---

## Getting started

```bash
cp .env.example .env
# Fill in DATABASE_URL, AUTH_SECRET, AUTH_GITHUB_ID, AUTH_GITHUB_SECRET

pnpm install
pnpm db:generate
pnpm db:migrate
pnpm dev        # http://localhost:3000
pnpm build
pnpm lint       # biome + eslint
pnpm validate   # format + lint:fix + type-check (next lint)
```

Copy `.env.example` to `.env` and set:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AUTH_SECRET` | Yes | next-auth secret |
| `AUTH_GITHUB_ID` | Yes | GitHub OAuth client ID |
| `AUTH_GITHUB_SECRET` | Yes | GitHub OAuth client secret |
| `NEXT_PUBLIC_API_URL` | No (default: `/api`) | API base URL |
| `OPENAI_API_KEY` | If using AI | OpenAI key for Vercel AI SDK |

Env vars are validated at startup via `src/config/config.ts` — see [architecture.md](docs/architecture.md).

---

## Database

A local PostgreSQL instance is provided via Docker Compose ([`docker-compose.yml`](docker-compose.yml)), preconfigured to match the default `DATABASE_URL`.

```bash
pnpm db:up        # start dockerized Postgres (detached)
pnpm db:migrate   # apply Prisma migrations
pnpm db:generate  # regenerate Prisma client after schema changes
pnpm docker:up    # build and start the full app (api + db)
pnpm docker:down  # stop all containers
```

Data persists across restarts in the `postgres-data` named volume.

---

## Docs

| File | Contents |
|------|----------|
| [`docs/architecture.md`](docs/architecture.md) | Layer diagram, data flow, server/tRPC, RSC rules |
| [`docs/conventions.md`](docs/conventions.md) | Naming, file structure, component/hook/service patterns |

**Layout:** `app/` (routing) · `src/features/` (domains) · `src/services/` (API) · `src/server/` (tRPC, Prisma, auth) · `src/providers/` (`<Providers>` in root layout) · `src/tests/` (unit + e2e)

---

## Project structure

```
app/                Next.js App Router (pages, layouts, API routes)
src/
  providers/        Global React providers (tRPC, React Query, etc.)
  features/         Domain-driven feature modules
  services/         Client API layer (per entity)
  server/           Server-only (tRPC, Prisma, next-auth)
  lib/              Singletons (http, queryClient, trpc, ai, flags)
  config/           Validated env vars
  components/ui/    shadcn/ui components
  styles/           Global CSS
  tests/
    unit/           Vitest unit tests
    e2e/            Playwright end-to-end tests
```

---

## Tech notes

- **React Compiler** enabled — auto-memoises. Avoid manual `useMemo`/`useCallback` unless profiling shows need.
- **Tailwind CSS 4** — no config file; customise via CSS variables in `src/styles/`.
- **Biome** handles formatting + fast linting; ESLint adds Next.js and React-specific rules on top.
- **shadcn/ui** components land in `src/components/ui/` via CLI — do not move them.
