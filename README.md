# Boilerplate Next

Starter template for full-stack Next.js apps. It comes with GitHub sign-in, a tRPC API, a PostgreSQL database through Prisma, tests, linting and AI-agent configuration already wired up, so a new project starts from working conventions instead of an empty folder.

## Features

- GitHub sign-in with [Better Auth](https://www.better-auth.com), database sessions and the Prisma adapter, plus a sign-in page (GitHub creates the account on the first sign-in) and a protected `/dashboard` with a sign-out that clears the query cache
- A proxy (`src/proxy.ts`) that sends requests for `/dashboard` and everything below it without a session cookie to `/sign-in`, which brings the visitor back to the page they asked for; each protected page (`requireSession()`) and `protectedProcedure` check the session itself
- tRPC v11 endpoint at `/api/trpc` with superjson, a session-aware context, `publicProcedure` / `protectedProcedure` helpers, masked internal errors and a `user.me` route the dashboard reads from a Server Component
- One retry layer per path: React Query for tRPC queries, ky for GETs to external APIs, none for mutations
- Prisma schema with the Better Auth models (`User`, `Session`, `Account`, `Verification`) and a Docker Compose PostgreSQL 17 service
- A ky client for external APIs, with MSW mocks turned on by `NEXT_PUBLIC_API_MOCKING`
- Zod-validated environment variables
- Security headers on every response, and error and not-found screens that never show an error's message

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack, React Compiler), React 19, TypeScript 6, TanStack Query 5, Zustand, React Hook Form, Zod, ky
- **Backend:** tRPC 11 (TanStack Query integration), Better Auth
- **Database:** PostgreSQL 17, Prisma 7 (pg driver adapter)
- **UI:** Tailwind CSS 4, shadcn/ui components on Base UI primitives, Lucide as the shadcn icon library (`shadcn add` installs `lucide-react` with the first component that uses it)
- **Testing:** Vitest, Playwright, MSW
- **Tooling:** Biome, ESLint, Husky, EditorConfig, Docker Compose, pnpm, GitHub Actions CI, Dependabot
- **AI tooling:** agent skills in `.agents/skills/` (linked into `.claude/skills/` for Claude Code), pinned in `skills-lock.json`. Some skills include Python helper scripts, which is why GitHub lists Python as a language.

## Getting Started

### Prerequisites

- Node.js 26 (see `.nvmrc`)
- pnpm 12 (pinned in `package.json`; Node 26 no longer ships corepack, so `npm install --global corepack@latest && corepack enable` picks it up)
- Docker, for the local PostgreSQL database
- A GitHub OAuth app, for sign-in

### Installation

Create a new repository from this template with **Use this template** on GitHub, or with the GitHub CLI:

```bash
gh repo create <your-app> --template IgrPhillipe/boilerplate-next --private --clone
cd <your-app>
pnpm install
cp .env.example .env
```

Then rename the package in `package.json`, fill in `.env` and replace the `home` feature with your own. To work on the template itself:

```bash
git clone git@github.com:IgrPhillipe/boilerplate-next.git
cd boilerplate-next
pnpm install
cp .env.example .env
```

`.env` holds the database connection (`DB_*`, required, also used by the Docker Postgres service; change `DB_PORT` if 5432 is taken), the Better Auth secret and URL (`BETTER_AUTH_*`), the GitHub OAuth keys (`GITHUB_CLIENT_*`), the base URL of the external API (`NEXT_PUBLIC_API_URL`, defaults to `/api`) and the mock switch (`NEXT_PUBLIC_API_MOCKING`, `on` or `off`).

`pnpm build` needs none of these, only `NEXT_PUBLIC_API_URL` if yours isn't `/api`, since it is inlined into the bundle. A production server (`pnpm start`) refuses to start without the required ones, naming them.

`BETTER_AUTH_SECRET` signs the session cookies, so it is required and at least 32 characters long, and the app refuses to start in production with a placeholder such as `your-secret-here`. Generate one with `openssl rand -base64 32` and paste it into `.env`. Never reuse a secret from an example or another project.

`BETTER_AUTH_URL` is the app's public URL (`http://localhost:3000` in `.env.example`); Better Auth builds the OAuth callback from it and trusts requests only from its origin, so set it to the deployed URL in production.

GitHub sign-in stays off until `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` are set. Create an OAuth app at <https://github.com/settings/developers> with the callback URL `<BETTER_AUTH_URL>/api/auth/callback/github`.

### Running

```bash
pnpm db:up
pnpm db:migrate
pnpm dev
```

`pnpm install` generates the Prisma client (`postinstall`); run `pnpm db:generate` after changing the schema.

The app runs at `http://localhost:3000`. Other scripts:

- `pnpm build` / `pnpm start`: build (no secrets needed) and serve for production
- `pnpm test:start`: after a build, check that the server refuses to start on an invalid environment and serves on a complete one
- `pnpm db:studio`: open Prisma Studio; `pnpm db:down` stops the database; `pnpm db:migrate:deploy` applies the migrations without creating one (production)
- `pnpm test`: run the unit specs once, without a database (`pnpm test:watch` for watch mode, `pnpm test:coverage` to enforce the coverage thresholds)
- `pnpm test:e2e`: run the database contracts (needs `pnpm db:up`), then the Playwright journeys against a `pnpm dev` it starts on its own database (stop your own `pnpm dev` first; run `pnpm exec playwright install chromium` once)
- `pnpm lint`: generate the route types (`pnpm typegen`), then run Biome and ESLint
- `pnpm check`: check the shared standard files (`pnpm standards`), lint, type-check and test without changing files (runs on `git push` through Husky)
- `pnpm validate`: format, fix lint issues and type-check

## Project Structure

```text
src/
  app/             App Router: (app) and (auth) route groups, auth and tRPC API routes
  instrumentation.ts  Refuses a production start with an invalid environment
  proxy.ts         Redirects protected routes without a session cookie to /sign-in
  features/        Domain modules (pages, components, hooks, schemas, store, types)
  mocks/           MSW worker and handlers that mock external APIs in development
  server/          Server-only code: Better Auth, Prisma client and schema, tRPC routers
  providers/       Global providers (tRPC, React Query, mocks)
  lib/             Singletons: http, query client, retry policy, tRPC, dayjs, utils
  config/          Zod-validated environment variables
  components/ui/   shadcn/ui components (Base UI)
  styles/          Global CSS and theme variables
  tests/           Playwright journeys, test fixtures and the test database setup
docs/              Architecture, conventions, standards and the test standard
standards/         Configs and docs shared with the other boilerplates
.agents/skills/    AI-agent skills (linked from .claude/skills/)
```

See [docs/architecture.md](docs/architecture.md) for layers and data flow, [docs/conventions.md](docs/conventions.md) for naming and file patterns, and [docs/testing.md](docs/testing.md) for the test standard and [docs/testing-stack.md](docs/testing-stack.md) for how this repo meets it.

## Maintaining this template

This template is one of three boilerplates (`boilerplate-nest`, `boilerplate-next` and `boilerplate-vite`) that share one standard. The shared files live in `standards/` and are listed, with their hashes, in `standards/manifest.json`. `pnpm standards` checks that none of them drifted, and `pnpm check` runs it first. A change to a shared file goes to the three boilerplates together, with a migration in `standards/migrations/` (see [standards/README.md](standards/README.md) and [docs/standards.md](docs/standards.md)).

## License

MIT. See [LICENSE](LICENSE).
