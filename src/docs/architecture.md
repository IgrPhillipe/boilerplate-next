# Architecture

Overview of the architectural decisions defined for this boilerplate.

---

## Layers

```
┌─────────────────────────────────┐
│           routes/               │  Routing (TanStack Router, file-based)
├─────────────────────────────────┤
│      features/<feature>/        │  Domains: pages + components + schemas + local hooks
├─────────────────────────────────┤
│          services/              │  API: HTTP requests + query/mutation hooks
├─────────────────────────────────┤
│            lib/                 │  Singletons: http, queryClient, ai, utils
├─────────────────────────────────┤
│           config/               │  Validated env vars (Zod) — single source of truth
└─────────────────────────────────┘
```

**Dependency flow:** routes → features → services → lib → config  
Upper layers import lower layers. Never the reverse.

---

## Routing

- **TanStack Router** with file-based routing in `src/routes/`
- Each file exports `Route = createFileRoute(...)`
- `routeTree.gen.ts` is auto-generated — never edit manually
- `__root.tsx` is the root layout (global providers, outlets)
- File names: kebab-case (`/my-page.tsx`)

```
routes/
├── __root.tsx       # root layout with <Outlet />
└── index.tsx        # route "/"
```

---

## Features

Domain-driven organization. Each feature is self-contained and exposes only via `index.ts`.

```
features/
├── shared/          # cross-feature utilities (not a business domain)
│   ├── hooks/       # useZodForm, useLocalStorage
│   ├── schemas/     # shared schemas (e.g. paginationSchema)
│   ├── store/       # Zustand (useAppStore)
│   ├── types/       # ApiResponse<T>, PaginatedData<T>
│   └── index.ts
└── <feature>/
    ├── pages/       # page components (barrel export)
    ├── components/  # components exclusive to this feature
    ├── schemas/     # feature Zod schemas
    └── index.ts     # only public interface
```

Rules:
- Imports between features always via barrel: `@features/fleet` ✅, `@features/fleet/components/Card` ❌
- `features/shared` contains no business logic — only reusable utilities

---

## Services

API access layer. Separates HTTP requests from React hooks.

```
services/
├── index.ts              # re-exports everything
├── <entity>.ts           # requests + hooks for one entity
└── query-keys.ts         # query key factories
```

Structure of a service file:

```typescript
// services/vehicles.ts

// 1. Query keys
export const vehicleKeys = {
  all: () => ["vehicles"] as const,
  list: (params: GetVehiclesParams) => [...vehicleKeys.all(), "list", params] as const,
  detail: (id: number) => [...vehicleKeys.all(), "detail", id] as const,
}

// 2. HTTP requests (pure functions, no React)
export const getVehicles = async (params: GetVehiclesParams) =>
  http.get("vehicles", { searchParams: params }).json<ApiResponse<PaginatedData<Vehicle>>>()

export const createVehicle = async (data: VehicleFormData) =>
  http.post("vehicles", { json: data }).json<ApiResponse<Vehicle>>()

// 3. React Query hooks
export const useGetVehicles = (params: GetVehiclesParams) =>
  useQuery({ queryKey: vehicleKeys.list(params), queryFn: () => getVehicles(params) })

export const useCreateVehicle = () =>
  useMutation({
    mutationFn: createVehicle,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: vehicleKeys.all() }),
  })
```

---

## State

| Type | Tool | Location |
|------|------|----------|
| Server / cache | TanStack Query | `services/` |
| Global client-side | Zustand (`useAppStore`) | `features/shared/store/` |
| Local component | `useState` | inline |
| Local persisted | `useLocalStorage` | `features/shared/hooks/` |

Zustand: single global store (`useAppStore`). Add slices to the same store — do not create multiple stores.

---

## Lib (Singletons)

| File | Exports | Usage |
|------|---------|-------|
| `lib/http.ts` | `http` (ky) | HTTP client — single configuration point |
| `lib/query-client.ts` | `queryClient` | TanStack Query instance (`staleTime: 60s`, `retry: 1`) |
| `lib/ai.ts` | `openai` | OpenAI client via Vercel AI SDK |
| `lib/utils.ts` | `cn` | Tailwind class merge (clsx + twMerge) |

Never instantiate ky, QueryClient, or OpenAI outside of `lib/`.

---

## Providers (main.tsx)

Wrapping order defined in `main.tsx`:

```tsx
<StrictMode>
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
  </QueryClientProvider>
</StrictMode>
```

Add new providers here, in the correct order (most global first).

---

## Shared Types

Defined in `features/shared/types/index.ts`:

```typescript
interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

interface PaginatedData<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
```

Use `ApiResponse<PaginatedData<T>>` for paginated endpoints.  
Domain types live in `services/<entity>.ts` or `features/<feature>/schemas/`.

---

## Config

Environment variables are validated once at startup in `src/config/config.ts` with Zod.  
Parsed values are exported as named constants via the `@config` barrel — never read `import.meta.env` elsewhere.

```typescript
import { API_URL, OPENAI_API_KEY, type Env } from "@config"
```

| Constant | Env var | Required | Default |
|----------|---------|----------|---------|
| `API_URL` | `VITE_API_URL` | No | `/api` |
| `OPENAI_API_KEY` | `VITE_OPENAI_API_KEY` | If using AI | — |

`Env` is the parsed output type (`z.output<typeof envSchema>`).  
`src/vite-env.d.ts` augments `ImportMetaEnv` for IDE autocomplete when editing the schema.  
Invalid values throw at module load with a descriptive error.  
Add new variables to the Zod schema, `vite-env.d.ts`, and export a constant in `config.ts`.

---

## Environment Variables

Copy `.env.example` to `.env` and set values as needed.

| Variable | Required | Usage |
|----------|----------|-------|
| `VITE_API_URL` | No (default: `/api`) | `http` client base URL |
| `VITE_OPENAI_API_KEY` | If using AI | OpenAI client |

Always consume via `@config` — never `import.meta.env` or `process.env` on the frontend.
