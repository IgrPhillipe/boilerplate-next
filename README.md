# Boilerplate Next

Starter template for full-stack Next.js apps. It comes with GitHub sign-in, a tRPC API, a PostgreSQL database through Prisma, tests, linting and AI-agent configuration already wired up, so a new project starts from working conventions instead of an empty folder.

## Features

- GitHub sign-in with Auth.js (next-auth v5), JWT sessions and the Prisma adapter, plus sign-in and sign-up pages
- A proxy (`src/proxy.ts`) that redirects unauthenticated requests under `/dashboard` to `/sign-in`
- tRPC v11 endpoint at `/api/trpc` with superjson, a session-aware context and `publicProcedure` / `protectedProcedure` helpers
- Prisma schema with the Auth.js models (`User`, `Account`, `Session`, `VerificationToken`) and a Docker Compose PostgreSQL 17 service
- Client-side API layer per entity with ky, TanStack Query hooks, Zod schemas and MSW mocks started in development
- Zod-validated environment variables, a server-only OpenAI client for the Vercel AI SDK and an example feature flag with the Flags SDK (`src/lib/flags.ts`)

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack, React Compiler), React 19, TypeScript 6, TanStack Query 5, Zustand, React Hook Form, Zod, ky
- **Backend:** tRPC 11 (TanStack Query integration), Auth.js (next-auth v5)
- **Database:** PostgreSQL 17, Prisma 7 (pg driver adapter)
- **UI:** Tailwind CSS 4, shadcn/ui components on Base UI primitives, Lucide icons
- **Testing:** Vitest, Playwright, MSW
- **Tooling:** Biome, ESLint, Husky, EditorConfig, Docker Compose, pnpm, GitHub Actions CI, Dependabot
- **AI tooling:** agent skills in `.agents/skills/` (linked into `.claude/skills/` for Claude Code), pinned in `skills-lock.json`. Some skills include Python helper scripts, which is why GitHub lists Python as a language.

## Getting Started

### Prerequisites

- Node.js 26 (see `.nvmrc`)
- pnpm 12 (pinned in `package.json`; `corepack enable` picks it up)
- Docker, for the local PostgreSQL database
- A GitHub OAuth app, for sign-in

### Installation

Create a new repository from this template with **Use this template** on GitHub, or with the GitHub CLI:

```bash
gh repo create <your-app> --template IgrPhillipe/boilerplate-next --private --clone
cd <your-app>
pnpm install
cp .env.example .env
npx auth secret
```

Then rename the package in `package.json`, fill in `.env` and replace the `example` and `users` services and the `home` feature with your own. To work on the template itself:

```bash
git clone git@github.com:IgrPhillipe/boilerplate-next.git
cd boilerplate-next
pnpm install
cp .env.example .env
npx auth secret
```

`.env` holds the database connection (`DB_*`, required, also used by the Docker Postgres service; change `DB_PORT` if 5432 is taken), the Auth.js secret and GitHub OAuth keys (`AUTH_*`), the API base URL (`NEXT_PUBLIC_API_URL`, defaults to `/api`) and the optional `OPENAI_API_KEY` and `FLAGS_SECRET`.

`AUTH_SECRET` signs the session cookies, so it is required and at least 32 characters long, and the app refuses to start in production with a placeholder such as `your-secret-here`. `npx auth secret` generates one and adds it to your env file; `openssl rand -base64 32` works too. Never reuse a secret from an example or another project.

Auth.js trusts the request host only in development. `pnpm start` and deployed builds need `AUTH_URL` (the app's public URL) or `AUTH_TRUST_HOST=true` (behind a proxy that sets the `Host` header), otherwise every `/api/auth/*` call answers 500 `UntrustedHost`. `.env.example` sets both for `http://localhost:3000`; change them for your deployment.

### Running

```bash
pnpm db:up
pnpm db:generate
pnpm db:migrate
pnpm dev
```

The app runs at `http://localhost:3000`. Other scripts:

- `pnpm build` / `pnpm start`: build and serve for production
- `pnpm db:studio`: open Prisma Studio; `pnpm db:down` stops the database
- `pnpm test`: run the unit specs once, without a database (`pnpm test:watch` for watch mode, `pnpm test:coverage` to enforce the coverage thresholds)
- `pnpm test:e2e`: run the database contracts (needs `pnpm db:up`), then the Playwright journeys against `pnpm dev` (run `pnpm exec playwright install chromium` once first)
- `pnpm lint`: run Biome and ESLint
- `pnpm check`: lint, type-check and test without changing files (runs on `git push` through Husky)
- `pnpm validate`: format, fix lint issues and type-check

## Project Structure

```text
src/
  app/             App Router: (app) and (auth) route groups, auth and tRPC API routes
  features/        Domain modules (pages, components, hooks, schemas, store)
  services/        Client API layer per entity, with query hooks and MSW mocks
  server/          Server-only code: Auth.js, Prisma client and schema, tRPC routers
  providers/       Global providers (tRPC, React Query, mocks)
  lib/             Singletons: http, query client, tRPC, AI, flags, utils
  config/          Zod-validated environment variables
  components/ui/   shadcn/ui components
  tests/           Playwright journeys and shared test fixtures
docs/              Architecture and coding conventions
.agents/skills/    AI-agent skills (linked from .claude/skills/)
```

See [docs/architecture.md](docs/architecture.md) for layers and data flow, [docs/conventions.md](docs/conventions.md) for naming and file patterns, and [docs/testing.md](docs/testing.md) for the test standard and [docs/testing-stack.md](docs/testing-stack.md) for how this repo meets it.

## License

MIT. See [LICENSE](LICENSE).
