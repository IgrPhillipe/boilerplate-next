# boilerplate-vite

React 19 frontend boilerplate. Opinionated stack, conventions documented, ready to extend.

**Stack:** Vite 8 · React 19 · TypeScript 6 · TanStack Router · TanStack Query 5 · Zustand · Zod · React Hook Form · ky · Tailwind CSS 4 · shadcn/ui · Vercel AI SDK

---

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check + bundle
pnpm lint       # biome + eslint
```

Copy `.env.example` to `.env` and set:

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | No (default: `/api`) | API base URL |
| `VITE_OPENAI_API_KEY` | If using AI | OpenAI key for Vercel AI SDK |

Env vars are validated at startup via `src/config/config.ts` — see [architecture.md](src/docs/architecture.md#config).

---

## Docs

| File | Contents |
|------|----------|
| [`src/docs/architecture.md`](src/docs/architecture.md) | Layer diagram, data flow, provider order, singletons |
| [`src/docs/conventions.md`](src/docs/conventions.md) | Naming, file structure, component/hook/service patterns |

---

## Tech notes

- **React Compiler** enabled — auto-memoises. Avoid manual `useMemo`/`useCallback` unless profiling shows need.
- **TanStack Router** uses `autoCodeSplitting: true` — routes lazy-loaded automatically.
- **Tailwind CSS 4** — no config file; customise via CSS variables in `src/styles/`.
- **Biome** handles formatting + fast linting; ESLint adds React-specific rules on top.
- **shadcn/ui** components land in `src/components/ui/` via CLI — do not move them.
