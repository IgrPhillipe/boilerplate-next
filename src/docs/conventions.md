# Conventions

Patterns extracted from existing code to ensure consistency across contributors.

Stack: React 19 + TanStack Router + TanStack Query + Zustand + Zod + react-hook-form + ky + Tailwind CSS 4 + shadcn/ui

---

## Folder Structure

```
src/
├── components/
│   └── ui/                 # shadcn/Radix primitives — kebab-case, no own folder
├── docs/                   # internal project documentation
├── features/
│   ├── shared/             # cross-feature utilities (hooks, schemas, store, types)
│   └── <feature>/
│       ├── hooks/          # one hook per folder (HookName/HookName.ts + index.ts)
│       ├── pages/          # one page per folder (PageName/PageName.tsx + index.ts)
│       ├── schemas/        # Zod validation
│       ├── components/     # components exclusive to this feature
│       └── index.ts        # barrel — only public interface of the feature
├── config/                 # validated env vars (config.ts)
├── lib/                    # http.ts, query-client.ts, ai.ts, utils.ts
├── routes/                 # TanStack Router file-based routing (kebab-case)
├── services/               # API hooks + requests (cross-feature)
└── styles/                 # index.css + CSS variables
```

---

## Path Aliases

Always use aliases — never relative paths between distinct modules.

| Alias | Resolves to |
|-------|-------------|
| `@/*` | `src/*` |
| `@components/*` | `src/components/*` |
| `@features/*` | `src/features/*` |
| `@config` | `src/config/` |
| `@config/*` | `src/config/*` |
| `@lib/*` | `src/lib/*` |
| `@routes/*` | `src/routes/*` |
| `@services/*` | `src/services/*` |
| `@hooks/*` | `src/hooks/*` |
| `@styles/*` | `src/styles/*` |
| `@assets/*` | `src/assets/*` |

---

## Functions and Arrow Functions

**Always `const` + arrow function.** Never `function` declarations.

```typescript
// ❌
function formatDate(date: Date) { ... }
export default function MyComponent() { ... }

// ✅
const formatDate = (date: Date) => { ... }
const MyComponent = () => { ... }
export default MyComponent
```

Applies to: components, hooks, utilities, callbacks, handlers.

---

## Function Parameters

**Prefer object params when 2+ arguments.** Single param may be positional.

```typescript
// ❌ multiple positional params
const createVehicle = (name: string, type: string, fleetId: number) => { ... }
const useGetVehicles = (page: number, pageSize: number, search: string) => { ... }

// ✅ object destructuring when 2+ params
const createVehicle = ({ name, type, fleetId }: CreateVehicleParams) => { ... }
const useGetVehicles = ({ page, pageSize, search }: GetVehiclesParams) => { ... }

// ✅ positional OK with 1 param
const getVehicle = (id: number) => { ... }
const formatDate = (date: Date) => { ... }
```

Applies to: utility functions, API requests, custom hooks.

---

## Pages

**Name:** `PascalCase` + `Page` suffix  
**Location:** `features/<feature>/pages/<PageName>/`  
**Structure:** folder with same name + barrel export

```
FleetListPage/
  ├── FleetListPage.tsx
  └── index.ts     →  export { FleetListPage } from './FleetListPage'
```

| Type | Pattern | Example |
|------|---------|---------|
| List | `<Entity>ListPage` | `FleetListPage` |
| Create form | `<Entity>FormPage` | `FleetFormPage` |
| Edit form | `<Entity>EditPage` | `FleetEditPage` |
| Detail | `<Entity>DetailPage` | `FleetDetailPage` |

---

## Hooks

**Pattern:** `use<Action><Entity>` — `use` prefix required, action in English  
**Location:** `features/<feature>/hooks/<HookName>/`  
**Structure:** folder + barrel export (same as pages)

| Operation | Pattern | Example |
|-----------|---------|---------|
| Fetch list | `useGet<Entities>` | `useGetVehicles` |
| Fetch by id | `useGet<Entity>` | `useGetVehicle` |
| Create | `useCreate<Entity>` | `useCreateVehicle` |
| Update | `useUpdate<Entity>` | `useUpdateVehicle` |
| Delete | `useDelete<Entity>` | `useDeleteVehicle` |

Rules:
- API hooks (query/mutation) live in `src/services/` — not in `features/`
- Query hooks return `useQuery({...})` — no extra local state
- Mutation hooks return `useMutation({...})` + `onSuccess` invalidates relevant queries
- Query keys always via factory in `services/query-keys.ts`
- Forms: always use `useZodForm` from `@features/shared` — never raw `useForm` without resolver

```typescript
// services/query-keys.ts
export const vehicleKeys = {
  all: () => ["vehicles"] as const,
  lists: () => [...vehicleKeys.all(), "list"] as const,
  list: (params: GetVehiclesParams) => [...vehicleKeys.lists(), params] as const,
  detail: (id: number) => [...vehicleKeys.all(), "detail", id] as const,
}
```

---

## State

| Type | Tool | Location |
|------|------|----------|
| Server (cache) | TanStack Query hooks | `services/` |
| Global client | Zustand `useAppStore` | `features/shared/store/` |
| Local simple | `useState` | inline in component |
| Local persisted | `useLocalStorage` from `@features/shared` | inline or dedicated hook |

---

## HTTP Client

`http` instance exported from `@lib/http` (ky). **Never import ky directly.**

```typescript
// ✅
import { http } from "@lib/http"
const data = await http.get("vehicles").json<Vehicle[]>()

// ❌
import ky from "ky"
```

Default config: prefix from `API_URL` (`@config`), 30s timeout, auto-retry on GET.

---

## Functions / Utilities

| Where | File | Naming pattern |
|-------|------|----------------|
| HTTP requests | `services/<entity>.ts` | `getVehicles`, `createVehicle` |
| Query/mutation hooks | `services/<entity>.ts` | `useGetVehicles`, `useCreateVehicle` |
| General utilities | `lib/utils.ts` | `cn`, `formatDate` |

API requests follow: `get<Entities>()` / `get<Entity>(id)` / `create<Entity>(data)` / `update<Entity>({ id, data })` / `delete<Entity>(id)`

No long inline functions in components — extract to `services/` or `lib/`.

---

## Forms / Schemas

**Validation:** Zod  
**Form state:** react-hook-form via `useZodForm`  
**Location:** `features/<feature>/schemas/<entity>-schema.ts`

```typescript
// features/fleet/schemas/vehicle-schema.ts
export const vehicleCreateSchema = z.object({ ... })
export const vehicleUpdateSchema = vehicleCreateSchema.partial()
export const vehicleSchema = vehicleCreateSchema.extend({ id: z.number() })

// types always inferred from Zod — never a separate interface for form data
export type Vehicle = z.infer<typeof vehicleSchema>
export type VehicleFormData = z.infer<typeof vehicleCreateSchema>
```

```typescript
// usage in component
const form = useZodForm(vehicleCreateSchema, { name: "" })
```

---

## Components

**Name:** `PascalCase`, folder with same name + barrel export  
**Exception:** `ui/` components use kebab-case without folder (shadcn pattern — do not move)

```
// Shared
components/DataTable/
  ├── DataTable.tsx
  └── index.ts

// Feature-scoped
features/fleet/components/VehicleStatusBadge/
  ├── VehicleStatusBadge.tsx
  └── index.ts
```

- Props: named type `<ComponentName>Props` in same file
- Composition: `asChild` via Radix Slot
- className: always via `cn()` from `@lib/utils`

---

## Tests

All test files live in `src/tests/`, mirroring the source tree structure.

```
src/tests/
├── lib/
│   └── utils.test.ts
└── features/
    └── shared/
        └── hooks/
            └── useLocalStorage.test.ts
```

| Rule | Detail |
|------|--------|
| Location | `src/tests/<mirrors-src-path>/` |
| File naming | `<name>.test.ts` — unit/integration |
| File naming | `<name>.spec.ts` — behavior/contract specs |
| Imports | always via aliases (`@lib/utils`, `@features/shared`) — never relative |
| Runner | Vitest (`pnpm test`) |

No test files alongside source files — keep `src/` clean.

---

## Barrel Exports

Features expose only via `index.ts`. Never import internals directly.

```typescript
// ❌
import { VehicleCard } from "@features/fleet/components/VehicleCard"

// ✅
import { VehicleCard } from "@features/fleet"
```

---

## Environment Variables

Validated in `src/config/config.ts` with Zod. Import via `@config` barrel — never `import.meta.env` directly.

```typescript
import { API_URL, OPENAI_API_KEY, type Env } from "@config"
```

| Constant | Env var | Usage |
|----------|---------|-------|
| `API_URL` | `VITE_API_URL` | API base URL (default: `/api`) |
| `OPENAI_API_KEY` | `VITE_OPENAI_API_KEY` | OpenAI key (Vercel AI SDK) |

To add a variable: extend the Zod schema in `config.ts`, augment `ImportMetaEnv` in `vite-env.d.ts`, export a `UPPER_SNAKE_CASE` constant, document it in `.env.example`.

---

## Naming Reference

| Context | Pattern | Example |
|---------|---------|---------|
| Components / Pages | PascalCase | `FleetListPage`, `DataTable` |
| Hooks | camelCase + `use` prefix | `useGetVehicles`, `useZodForm` |
| Functions / arrow fns | camelCase, verb+noun | `createVehicle`, `formatDate` |
| Variables | camelCase | `pageCount`, `isLoading` |
| Constants | UPPER_SNAKE_CASE | `PAGE_SIZE`, `API_URL` |
| Schema files | kebab-case + `-schema.ts` | `vehicle-schema.ts` |
| Query-keys files | `query-keys.ts` | — |
| Route files | kebab-case | `add.tsx`, `index.tsx` |
| Types / Interfaces | PascalCase | `VehicleFormData`, `GetVehiclesParams` |
| Enums | PascalCase | `VehicleStatus` |
| Alias imports | always alias, never `../..` | `@features/fleet` |
