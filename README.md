# Boilerplate Next

Full-stack Next.js template with GitHub sign-in, tRPC, Prisma and PostgreSQL.

## Features

- GitHub sign-in with database sessions
- Protected routes with return to the requested page
- tRPC API with public and protected procedures
- HTTP client for external APIs with MSW mocks
- Zod validation for environment variables
- Security headers and error screens

## Stack

- **Frontend:** Next.js 16, React 19, TypeScript 6, TanStack Query 5, Tailwind CSS 4, shadcn/ui
- **Backend:** tRPC 11, Better Auth, Zod
- **Database:** PostgreSQL 17, Prisma 7
- **Testing:** Vitest, Playwright, MSW
- **Tooling:** Biome, ESLint, GitHub Actions
- **Infra:** Docker

## Setup

Requires Node.js 26, pnpm 12, Docker and GitHub CLI.

```bash
gh repo create my-app --template IgrPhillipe/boilerplate-next --private --clone
cd my-app
pnpm install
cp .env.example .env
openssl rand -base64 32 # value of BETTER_AUTH_SECRET in .env
pnpm db:up
pnpm db:migrate
pnpm dev
```

App: `http://localhost:3000`. Variables: [.env.example](.env.example).

GitHub sign-in requires an [OAuth app](https://github.com/settings/developers) with the callback URL `http://localhost:3000/api/auth/callback/github`.

## Scripts

| Command            | Description                                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| `pnpm test`        | Unit tests                                                                                                 |
| `pnpm test:e2e`    | End-to-end tests, requires `pnpm db:up`, `pnpm exec playwright install chromium` and no running `pnpm dev` |
| `pnpm check`       | Lint, types and tests, read-only                                                                           |
| `pnpm validate`    | Format, lint fixes and types                                                                               |
| `pnpm db:generate` | Prisma client, after schema changes                                                                        |
| `pnpm db:drift`    | Schema against migrations (CI does it)                                                                     |

## Docs

- [Architecture](docs/architecture.md)
- [Conventions](docs/conventions.md)
- [Testing](docs/testing.md)
- [Deploy](docs/deploy.md)
- [Shared standard](standards/README.md)

## License

[MIT](LICENSE)
