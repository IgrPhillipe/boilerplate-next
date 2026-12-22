# AGENTS.md

Next.js 16 app with tRPC 11, Prisma 7 and Better Auth. Structure and conventions: `docs/architecture.md` and `docs/conventions.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- standards:start (shared by the boilerplates; change it in the three together, see standards/README.md) -->
## Shared rules

- Everything in the repository is in English: code, comments, docs, commit messages, pull requests.
- Commits follow Conventional Commits, `type(scope): summary`, with the types in `commitlint.config.mjs`. Subject only, at most 72 characters, imperative, lowercase first word, no trailing period, never a body or a trailer, one logical change per commit. The `commit-msg` hook checks it; never bypass it with `--no-verify`.
- Never add a `Co-authored-by` trailer or a "Generated with" line, in commits or in pull requests.
- Before you say a change is done, run `pnpm check`, and `pnpm test:e2e` when it touches a journey or an API contract.
- Tests follow `docs/testing.md`; how this stack meets it is in `docs/testing-stack.md`.
- Add a test only when the table in `docs/testing.md` asks for it, and stay within its limit.
- The project-wide conventions are in `docs/standards.md`; the ones of this stack in `docs/conventions.md` and `docs/architecture.md`.
- A file listed in `standards/manifest.json` is shared by the three boilerplates: change it in all three together, never in one, and add a migration (`standards/migrations/README.md`).
- A project made from a boilerplate takes a newer standard with the `sync-boilerplate` skill.
<!-- standards:end -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
