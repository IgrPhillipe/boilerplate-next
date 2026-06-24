# boilerplate-next

Next.js 15 fullstack boilerplate with App Router, tRPC, Prisma, and next-auth.

## Tech Stack

- **Framework:** Next.js 15 (App Router, RSC, PPR)
- **React:** React 19 + React Compiler
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **API:** tRPC v11 + TanStack Query 5
- **Database:** Prisma 6 + PostgreSQL
- **Auth:** next-auth v5
- **State:** Zustand 5
- **Forms:** React Hook Form + Zod 4
- **HTTP:** ky 2
- **AI:** Vercel AI SDK
- **Testing:** Vitest + Playwright
- **Lint/Format:** Biome + ESLint

## Getting Started

```bash
cp .env.example .env
# Fill in DATABASE_URL, AUTH_SECRET, AUTH_GITHUB_ID, AUTH_GITHUB_SECRET

pnpm install
pnpm db:generate
pnpm db:migrate
pnpm dev
```

## Project Structure

```
app/                Next.js App Router (pages, layouts, API routes)
src/
  providers/        Global React providers (tRPC, React Query, etc.)
  features/         Domain-driven feature modules
  services/         Client API layer (per feature)
  server/           Server-only (tRPC, Prisma, next-auth)
  lib/              Singletons (http, queryClient, trpc, ai, flags)
  config/           Validated env vars
  components/ui/    shadcn/ui components
  styles/           Global CSS
  tests/
    unit/           Vitest unit tests
    e2e/            Playwright end-to-end tests
```

See `docs/architecture.md` for layer diagram and `docs/conventions.md` for naming conventions.
