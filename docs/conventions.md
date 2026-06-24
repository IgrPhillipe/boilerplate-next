# Conventions

## Naming

| Context | Pattern | Example |
|---------|---------|---------|
| Components/Pages | PascalCase | `HeroSection`, `UserCard` |
| Next.js page files | `page.tsx` | `app/(app)/dashboard/page.tsx` |
| Hooks | `use<Action><Entity>` | `useGetUsers`, `useCreateUser` |
| API requests | camelCase verb+noun | `getUsers`, `createUser` |
| Variables | camelCase | `pageCount`, `isLoading` |
| Constants | UPPER_SNAKE_CASE | `PAGE_SIZE` |
| Schema files | kebab-case + `-schema.ts` | `user-schema.ts` |
| Service files | kebab-case | `query-keys.ts`, `requests.ts` |
| UI components | kebab-case (shadcn) | `button.tsx` |

## Folder Pattern

All components, pages, and hooks use the folder-per-unit pattern — no exceptions:

```
UnitName/
  UnitName.tsx   ← implementation
  index.ts       ← re-exports the named export
```

Applies in every context:

| Location | Example |
|----------|---------|
| `features/<name>/components/` | `Hero/Hero.tsx` + `Hero/index.ts` |
| `features/<name>/pages/` | `HomePage/HomePage.tsx` + `HomePage/index.ts` |
| `features/<name>/hooks/` | `useCounter/useCounter.ts` + `useCounter/index.ts` |
| `services/<name>/hooks/queries/` | `useGetUser/useGetUser.ts` + `useGetUser/index.ts` |
| `services/<name>/hooks/mutations/` | `useCreateUser/useCreateUser.ts` + `useCreateUser/index.ts` |
| `providers/` | `QueryProvider/QueryProvider.tsx` + `QueryProvider/index.ts` |

## Feature Scaffold

Every feature **must** contain all 6 folders. Create empty `index.ts` if unused:

```
src/features/<name>/
  components/   — UI components
  pages/        — Page components
  hooks/        — Feature-local hooks
  store/        — Zustand slices
  schemas/      — Zod schemas
  types/        — TypeScript types
  index.ts      — barrel re-export
```

## Services Hooks Structure

```
src/services/<name>/hooks/
  queries/
    <useHookName>/
      <useHookName>.ts
      index.ts
    index.ts          ← barrel for all queries
  mutations/
    <useHookName>/
      <useHookName>.ts
      index.ts
    index.ts          ← barrel for all mutations
  index.ts            ← barrel for all hooks
```

## Path Aliases

Always use `@` aliases — never relative paths (`../`):

| Alias | Maps to |
|-------|---------|
| `@/*` | `src/*` |
| `@components/*` | `src/components/*` |
| `@features/*` | `src/features/*` |
| `@config`, `@config/*` | `src/config` |
| `@lib/*` | `src/lib/*` |
| `@services/*` | `src/services/*` |
| `@server/*` | `src/server/*` |

Examples: `@/providers`, `@features/home`, `@services/users/requests`

## Rules

- Never use relative paths — always use `@` aliases (see table above)
- Never import internals of a feature: `@features/home` ✅, `@features/home/components/Hero` ❌
- `services/requests.ts` must be pure functions (no React hooks)
- `"use client"` only where strictly needed (hooks, event handlers, browser APIs)
- Forms: always `useZodForm` — never bare `useForm`
- Types inferred from Zod schemas: `z.infer<typeof schema>`
- Server-only code lives in `src/server/` — never import in client components
- Arrow functions only — no `function` declarations (exceptions: Next.js page/layout exports; shadcn/ui primitives in `src/components/ui/` and `src/lib/utils.ts`)
- Tests live in `src/tests/` mirroring the `src/` directory structure (`unit/` for Vitest, `e2e/` for Playwright)
- Global React providers go in `src/providers/`, each following the folder-per-unit pattern
