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

All hooks, components, and pages use the folder-per-unit pattern:

```
ComponentName/
  ComponentName.tsx   ← implementation
  index.ts            ← re-exports the named export
```

This applies everywhere: `features/<name>/components/`, `features/<name>/pages/`, `features/<name>/hooks/`, `services/<name>/hooks/queries/`, `services/<name>/hooks/mutations/`.

## Rules

- Never use relative paths — always use `@` aliases
- Never import internals of a feature: `@features/home` ✅, `@features/home/components/Hero` ❌
- `services/requests.ts` must be pure functions (no React hooks)
- `"use client"` only where strictly needed (hooks, event handlers, browser APIs)
- Forms: always `useZodForm` — never bare `useForm`
- Types inferred from Zod schemas: `z.infer<typeof schema>`
- Server-only code lives in `src/server/` — never import in client components
- Arrow functions only — no `function` declarations (exception: Next.js page/layout exports)
- Tests live in `src/tests/` mirroring the `src/` directory structure
- Global React providers go in `src/providers/`, each following the folder pattern
- Every feature must scaffold these folders (empty `index.ts` if unused): `components/`, `pages/`, `hooks/`, `store/`, `schemas/`, `types/`
