# Next.js 15 Fullstack Boilerplate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace current Vite SPA boilerplate with a Next.js 15 App Router fullstack template that preserves the same feature-based architecture and can be used as frontend-only or fullstack (tRPC + Prisma + next-auth).

**Architecture:** App Router for routing/RSC; tRPC v11 for type-safe API (optional fullstack mode); feature-based folder structure mirroring the Vite boilerplate; `services/` split per feature with requests, hooks, query keys, and types; `lib/` for singletons; `config/` for Zod env validation.

**Current state:** Vite SPA boilerplate with TanStack Router, Zod 4, Biome 2.5.1, Tailwind 4, shadcn/ui, React 19. The migration REPLACES bundler + router; all other patterns carry over intact.

**Tech Stack:** Next.js 15, React 19 + React Compiler, TypeScript 5, Tailwind 4 + shadcn/ui, tRPC v11, TanStack Query 5, Prisma 6 + PostgreSQL, next-auth v5, Zustand 5, React Hook Form + Zod 4, ky 2, Vercel AI SDK, Vercel Flags SDK, Biome 2, Vitest, Playwright.

---

## File Structure

```
boilerplate-next/
├── app/                          # Next.js App Router
│   ├── (auth)/
│   │   ├── sign-in/page.tsx
│   │   └── sign-up/page.tsx
│   ├── (app)/
│   │   └── page.tsx              # Home (protected)
│   ├── api/
│   │   ├── trpc/[trpc]/route.ts  # tRPC HTTP handler
│   │   └── auth/[...nextauth]/route.ts
│   └── layout.tsx                # Root layout + providers
├── src/
│   ├── components/
│   │   └── ui/                   # shadcn/ui (never move)
│   ├── features/
│   │   ├── shared/
│   │   │   ├── hooks/            # useZodForm, useLocalStorage
│   │   │   ├── schemas/          # shared Zod schemas
│   │   │   ├── store/            # Zustand global store
│   │   │   ├── types/            # ApiResponse, PaginatedData
│   │   │   └── index.ts
│   │   └── home/
│   │       ├── components/
│   │       ├── hooks/
│   │       └── index.ts
│   ├── services/                 # Per-feature API layer
│   │   └── <feature>/
│   │       ├── requests.ts       # Pure HTTP fns (ky) — client-side only
│   │       ├── hooks.ts          # useQuery / useMutation hooks
│   │       ├── query-keys.ts     # typed query key factories
│   │       └── types.ts          # request/response types
│   ├── server/                   # Server-only (never import in client components)
│   │   ├── trpc/
│   │   │   ├── index.ts          # createTRPCRouter, t object, procedures
│   │   │   ├── context.ts        # createContext (session, db)
│   │   │   └── routers/
│   │   │       └── app.ts        # appRouter + AppRouter type
│   │   ├── db/
│   │   │   ├── index.ts          # Prisma client singleton
│   │   │   └── schema.prisma
│   │   └── auth/
│   │       └── index.ts          # next-auth config
│   ├── styles/
│   │   └── index.css             # Tailwind 4 entry
│   ├── lib/
│   │   ├── http.ts               # ky singleton
│   │   ├── query-client.ts       # TanStack Query client
│   │   ├── trpc.ts               # tRPC React Query adapter
│   │   ├── ai.ts                 # Vercel AI SDK client
│   │   ├── flags.ts              # Vercel Flags SDK
│   │   └── utils.ts              # cn()
│   ├── config/
│   │   ├── config.ts             # Zod env validation
│   │   └── index.ts
│   └── middleware.ts             # next-auth middleware (route protection)
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
│   └── superpowers/plans/
├── .env.example
├── next.config.ts
├── tsconfig.json
├── biome.json
├── components.json
└── package.json
```

---

## Task 1: Scaffold Next.js 15 + base config (REPLACES Vite)

**Context:** Current project has vite.config.ts, index.html, tsconfig.app.json, tsconfig.node.json. These are all deleted/replaced.

**Files:**
- Delete: `vite.config.ts`, `index.html`, `tsconfig.app.json`, `tsconfig.node.json`
- Modify: `package.json`
- Create: `next.config.ts`
- Modify: `tsconfig.json`

- [ ] **Step 1: Remove Vite artifacts**

```bash
rm vite.config.ts index.html tsconfig.app.json tsconfig.node.json src/vite-env.d.ts
```

- [ ] **Step 2: Remove Vite + TanStack Router deps**

```bash
pnpm remove vite @vitejs/plugin-react @tailwindcss/vite @tanstack/react-router @tanstack/router-plugin vite-plugin-babel
```

- [ ] **Step 3: Install Next.js 15 core**

```bash
pnpm add next@15 react@19 react-dom@19
pnpm add -D @types/node @types/react @types/react-dom
```

- [ ] **Step 4: Write next.config.ts**

```typescript
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
	experimental: {
		reactCompiler: true,
		ppr: true,
	},
}

export default nextConfig
```

- [ ] **Step 5: Replace tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"],
      "@components/*": ["./src/components/*"],
      "@features/*": ["./src/features/*"],
      "@config": ["./src/config"],
      "@config/*": ["./src/config/*"],
      "@lib/*": ["./src/lib/*"],
      "@services/*": ["./src/services/*"],
      "@server/*": ["./src/server/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

Note: `@hooks/*` and `@routes/*` aliases are removed — hooks live in `@features/shared/hooks/` and routing is Next.js App Router.

- [ ] **Step 6: Update package.json scripts**

Replace the `scripts` block in `package.json`:

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "type-check": "tsc --noEmit",
    "lint": "biome check . && next lint",
    "lint:fix": "biome check --write .",
    "format": "biome format --write .",
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:studio": "prisma studio",
    "prepare": "husky"
  }
}
```

Also add to `package.json` root:
```json
{
  "prisma": {
    "schema": "src/server/db/schema.prisma"
  }
}
```

- [ ] **Step 7: Remove old routes directory**

```bash
rm -rf src/routes src/routeTree.gen.ts
```

- [ ] **Step 8: Verify no Vite references remain**

```bash
grep -r "vite\|import.meta.env\|routeTree" src/ --include="*.ts" --include="*.tsx" -l
```

Expected: no output (all Vite references gone).

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "chore: replace Vite with Next.js 15 App Router"
```

---

## Task 2: Install all remaining dependencies

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`

- [ ] **Step 1: Install tRPC + superjson**

```bash
pnpm add @trpc/server@11 @trpc/client@11 @trpc/react-query@11 superjson
```

- [ ] **Step 2: Install Prisma**

```bash
pnpm add @prisma/client@6
pnpm add -D prisma@6
```

- [ ] **Step 3: Install next-auth v5 + Prisma adapter**

```bash
pnpm add next-auth@5 @auth/prisma-adapter
```

- [ ] **Step 4: Install Vercel Flags**

```bash
pnpm add @vercel/flags
```

- [ ] **Step 5: Install ESLint for Next.js**

```bash
pnpm add -D eslint-config-next @eslint/eslintrc
```

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "chore: install tRPC, Prisma, next-auth, and remaining deps"
```

---

## Task 3: Tailwind 4 + shadcn/ui config migration

**Context:** Current `src/styles/index.css` already has Tailwind 4 CSS variables. `components.json` exists with `style: "radix-nova"`. We update aliases + keep CSS.

**Files:**
- Modify: `components.json`
- Create: `postcss.config.mjs`

- [ ] **Step 1: Write postcss.config.mjs**

```javascript
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
}
```

- [ ] **Step 2: Update components.json aliases for Next.js**

Replace `components.json`:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/index.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@components",
    "utils": "@lib/utils",
    "ui": "@components/ui",
    "lib": "@lib",
    "hooks": "@features/shared/hooks"
  }
}
```

- [ ] **Step 3: Verify shadcn components still exist**

```bash
ls src/components/ui/
```

Expected: `button.tsx` and any other previously added components.

- [ ] **Step 4: Commit**

```bash
git add postcss.config.mjs components.json
git commit -m "chore: update shadcn/ui config for Next.js App Router"
```

---

## Task 4: Config + lib singletons

**Context:** Current `src/config/config.ts` uses Zod 4 (`z.string().default()` still works) and `src/lib/` has `http.ts`, `query-client.ts`, `ai.ts`, `utils.ts`. We keep/update these and add `trpc.ts` + `flags.ts`.

**Files:**
- Modify: `src/config/config.ts`
- Modify: `src/lib/http.ts`
- Create: `src/lib/trpc.ts`
- Create: `src/lib/flags.ts`

- [ ] **Step 1: Update src/config/config.ts for server env vars**

```typescript
import { z } from "zod"

const configSchema = z.object({
	NEXT_PUBLIC_API_URL: z.string().default("/api"),
	OPENAI_API_KEY: z.string().optional(),
	DATABASE_URL: z.string().optional(),
	AUTH_SECRET: z.string().optional(),
	AUTH_GITHUB_ID: z.string().optional(),
	AUTH_GITHUB_SECRET: z.string().optional(),
	FLAGS_SECRET: z.string().optional(),
})

const parsed = configSchema.safeParse(process.env)

if (!parsed.success) {
	console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors)
	throw new Error("Invalid environment variables")
}

export const config = parsed.data
```

- [ ] **Step 2: Update src/lib/http.ts to use NEXT_PUBLIC_API_URL**

```typescript
import ky from "ky"
import { config } from "@config"

export const http = ky.create({
	prefixUrl: config.NEXT_PUBLIC_API_URL,
	timeout: 30_000,
	retry: {
		limit: 2,
		methods: ["get"],
	},
})
```

- [ ] **Step 3: Verify src/lib/query-client.ts and src/lib/utils.ts exist unchanged**

```bash
cat src/lib/query-client.ts
cat src/lib/utils.ts
```

Expected: both exist from Vite boilerplate. No changes needed.

- [ ] **Step 4: Write src/lib/trpc.ts**

```typescript
import { createTRPCReact } from "@trpc/react-query"
import type { AppRouter } from "@server/trpc/routers/app"

export const trpc = createTRPCReact<AppRouter>()
```

- [ ] **Step 5: Write src/lib/flags.ts**

```typescript
export const flagsSecret = process.env.FLAGS_SECRET
```

Note: `@vercel/flags` API varies by use case — keep this as a thin wrapper until a specific flag is needed.

- [ ] **Step 6: Update src/lib/ai.ts to remove Vite import.meta.env**

```typescript
import { createOpenAI } from "@ai-sdk/openai"
import { config } from "@config"

export const openai = createOpenAI({
	apiKey: config.OPENAI_API_KEY,
})
```

- [ ] **Step 7: Commit**

```bash
git add src/config src/lib
git commit -m "feat: update config and lib singletons for Next.js"
```

---

## Task 5: Prisma schema + DB singleton

**Files:**
- Create: `src/server/db/schema.prisma`
- Create: `src/server/db/index.ts`

- [ ] **Step 1: Create server/db directory**

```bash
mkdir -p src/server/db
```

- [ ] **Step 2: Write src/server/db/schema.prisma**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  accounts      Account[]
  sessions      Session[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Account {
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([provider, providerAccountId])
}

model Session {
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model VerificationToken {
  identifier String
  token      String
  expires    DateTime

  @@id([identifier, token])
}
```

- [ ] **Step 3: Write src/server/db/index.ts**

```typescript
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const db =
	globalForPrisma.prisma ??
	new PrismaClient({
		log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
	})

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db
```

- [ ] **Step 4: Generate Prisma client (requires DATABASE_URL in .env)**

```bash
cp .env.example .env
# Set DATABASE_URL in .env if not already set
pnpm db:generate
```

Expected: `✔ Generated Prisma Client` in output.

- [ ] **Step 5: Commit**

```bash
git add src/server/db
git commit -m "feat: add Prisma schema and DB singleton"
```

---

## Task 6: next-auth v5 + middleware

**Files:**
- Create: `src/server/auth/index.ts`
- Create: `app/api/auth/[...nextauth]/route.ts`
- Create: `src/middleware.ts`

- [ ] **Step 1: Create directories**

```bash
mkdir -p src/server/auth app/api/auth/\[...nextauth\]
```

- [ ] **Step 2: Write src/server/auth/index.ts**

```typescript
import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import GitHub from "next-auth/providers/github"
import { db } from "@server/db"

export const { handlers, auth, signIn, signOut } = NextAuth({
	adapter: PrismaAdapter(db),
	providers: [
		GitHub({
			clientId: process.env.AUTH_GITHUB_ID,
			clientSecret: process.env.AUTH_GITHUB_SECRET,
		}),
	],
	callbacks: {
		session: ({ session, user }) => ({
			...session,
			user: { ...session.user, id: user.id },
		}),
	},
})
```

- [ ] **Step 3: Write app/api/auth/[...nextauth]/route.ts**

```typescript
import { handlers } from "@server/auth"

export const { GET, POST } = handlers
```

- [ ] **Step 4: Write src/middleware.ts**

```typescript
import { auth } from "@/server/auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const protectedRoutes = ["/dashboard"]

export default auth((req: NextRequest & { auth: unknown }) => {
	const isProtected = protectedRoutes.some((route) =>
		req.nextUrl.pathname.startsWith(route),
	)
	if (isProtected && !req.auth) {
		return NextResponse.redirect(new URL("/sign-in", req.url))
	}
	return NextResponse.next()
})

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
```

- [ ] **Step 5: Commit**

```bash
git add src/server/auth src/middleware.ts app/api/auth
git commit -m "feat: add next-auth v5 with GitHub provider and route protection"
```

---

## Task 7: tRPC v11 setup

**Files:**
- Create: `src/server/trpc/context.ts`
- Create: `src/server/trpc/index.ts`
- Create: `src/server/trpc/routers/app.ts`
- Create: `app/api/trpc/[trpc]/route.ts`

- [ ] **Step 1: Create directories**

```bash
mkdir -p src/server/trpc/routers app/api/trpc/\[trpc\]
```

- [ ] **Step 2: Write src/server/trpc/context.ts**

```typescript
import { auth } from "@server/auth"
import { db } from "@server/db"
import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch"

export async function createContext(_opts: FetchCreateContextFnOptions) {
	const session = await auth()
	return { session, db }
}

export type Context = Awaited<ReturnType<typeof createContext>>
```

- [ ] **Step 3: Write src/server/trpc/index.ts**

```typescript
import { initTRPC, TRPCError } from "@trpc/server"
import superjson from "superjson"
import { ZodError } from "zod"
import type { Context } from "./context"

const t = initTRPC.context<Context>().create({
	transformer: superjson,
	errorFormatter({ shape, error }) {
		return {
			...shape,
			data: {
				...shape.data,
				zodError: error.cause instanceof ZodError ? error.cause.flatten() : null,
			},
		}
	},
})

export const createTRPCRouter = t.router
export const publicProcedure = t.procedure
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
	if (!ctx.session?.user) {
		throw new TRPCError({ code: "UNAUTHORIZED" })
	}
	return next({ ctx: { ...ctx, session: ctx.session } })
})
```

- [ ] **Step 4: Write src/server/trpc/routers/app.ts**

```typescript
import { createTRPCRouter } from "@server/trpc"

export const appRouter = createTRPCRouter({
	// add feature routers here: user: userRouter, etc.
})

export type AppRouter = typeof appRouter
```

- [ ] **Step 5: Write app/api/trpc/[trpc]/route.ts**

```typescript
import { fetchRequestHandler } from "@trpc/server/adapters/fetch"
import { appRouter } from "@server/trpc/routers/app"
import { createContext } from "@server/trpc/context"

const handler = (req: Request) =>
	fetchRequestHandler({
		endpoint: "/api/trpc",
		req,
		router: appRouter,
		createContext,
	})

export { handler as GET, handler as POST }
```

- [ ] **Step 6: Commit**

```bash
git add src/server/trpc app/api/trpc src/lib/trpc.ts
git commit -m "feat: add tRPC v11 with fetch adapter and React Query integration"
```

---

## Task 8: App layout + providers

**Files:**
- Create: `app/layout.tsx`
- Create: `src/components/providers.tsx`

- [ ] **Step 1: Write src/components/providers.tsx**

```typescript
"use client"

import { QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { httpBatchLink } from "@trpc/client"
import superjson from "superjson"
import { useState } from "react"
import { queryClient } from "@lib/query-client"
import { trpc } from "@lib/trpc"

export function Providers({ children }: { children: React.ReactNode }) {
	const [trpcClient] = useState(() =>
		trpc.createClient({
			links: [
				httpBatchLink({
					url: "/api/trpc",
					transformer: superjson,
				}),
			],
		}),
	)

	return (
		<trpc.Provider client={trpcClient} queryClient={queryClient}>
			<QueryClientProvider client={queryClient}>
				{children}
				<ReactQueryDevtools initialIsOpen={false} />
			</QueryClientProvider>
		</trpc.Provider>
	)
}
```

- [ ] **Step 2: Create app directory**

```bash
mkdir -p app
```

- [ ] **Step 3: Write app/layout.tsx**

```typescript
import type { Metadata } from "next"
import { Providers } from "@components/providers"
import "@/styles/index.css"

export const metadata: Metadata = {
	title: "Boilerplate",
	description: "Next.js 15 fullstack boilerplate",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body>
				<Providers>{children}</Providers>
			</body>
		</html>
	)
}
```

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx src/components/providers.tsx
git commit -m "feat: add root layout with tRPC and TanStack Query providers"
```

---

## Task 9: Migrate shared feature utilities

**Context:** `src/features/shared/` already exists with `hooks/useZodForm.ts`, `hooks/useLocalStorage.ts`, `store/index.ts`, `types/index.ts`. Update to remove Vite-specific patterns and add `'use client'` directives where needed.

**Files:**
- Modify: `src/features/shared/hooks/useZodForm.ts`
- Modify: `src/features/shared/hooks/useLocalStorage.ts`
- Verify: `src/features/shared/types/index.ts`
- Verify: `src/features/shared/store/index.ts`
- Verify: `src/features/shared/index.ts`

- [ ] **Step 1: Verify current shared types**

```bash
cat src/features/shared/types/index.ts
```

Expected: exports `ApiResponse<T>` and `PaginatedData<T>`. If missing, write:

```typescript
export interface ApiResponse<T> {
	data: T
	message: string
	success: boolean
}

export interface PaginatedData<T> {
	items: T[]
	total: number
	page: number
	pageSize: number
}
```

- [ ] **Step 2: Ensure useZodForm.ts has 'use client' directive**

Check file starts with `"use client"`. If not, add it as first line. Full content:

```typescript
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { UseFormProps } from "react-hook-form"
import type { ZodType } from "zod"
import type { z } from "zod"

export function useZodForm<TSchema extends ZodType>(
	schema: TSchema,
	options?: Omit<UseFormProps<z.infer<TSchema>>, "resolver">,
) {
	return useForm<z.infer<TSchema>>({
		...options,
		resolver: zodResolver(schema),
	})
}
```

- [ ] **Step 3: Ensure useLocalStorage.ts has 'use client' directive**

Full content:

```typescript
"use client"

import { useState } from "react"

export function useLocalStorage<T>(key: string, initialValue: T) {
	const [storedValue, setStoredValue] = useState<T>(() => {
		if (typeof window === "undefined") return initialValue
		try {
			const item = window.localStorage.getItem(key)
			return item ? (JSON.parse(item) as T) : initialValue
		} catch {
			return initialValue
		}
	})

	const setValue = (value: T | ((val: T) => T)) => {
		const valueToStore = value instanceof Function ? value(storedValue) : value
		setStoredValue(valueToStore)
		if (typeof window !== "undefined") {
			window.localStorage.setItem(key, JSON.stringify(valueToStore))
		}
	}

	return [storedValue, setValue] as const
}
```

- [ ] **Step 4: Ensure store/index.ts has no Vite env access**

Full content (no changes if correct):

```typescript
import { create } from "zustand"

interface AppState {
	// Add global state slices here
}

export const useAppStore = create<AppState>()(() => ({
	// initial state
}))
```

- [ ] **Step 5: Commit**

```bash
git add src/features/shared
git commit -m "feat: update shared feature utilities for Next.js RSC compatibility"
```

---

## Task 10: Services layer — users example

**Context:** Current `src/services/index.ts` is an empty barrel. This task establishes the per-feature service pattern.

**Files:**
- Create: `src/services/users/types.ts`
- Create: `src/services/users/query-keys.ts`
- Create: `src/services/users/requests.ts`
- Create: `src/services/users/hooks.ts`
- Create: `src/services/users/index.ts`
- Modify: `src/services/index.ts`

- [ ] **Step 1: Write src/services/users/types.ts**

```typescript
export interface User {
	id: string
	name: string | null
	email: string
	image: string | null
	createdAt: string
}

export interface CreateUserInput {
	name: string
	email: string
}

export interface UpdateUserInput {
	id: string
	data: Partial<Pick<User, "name" | "image">>
}

export interface ListUsersParams {
	page?: number
	pageSize?: number
	search?: string
}
```

- [ ] **Step 2: Write src/services/users/query-keys.ts**

```typescript
import type { ListUsersParams } from "./types"

export const userKeys = {
	all: () => ["users"] as const,
	lists: () => [...userKeys.all(), "list"] as const,
	list: (params: ListUsersParams) => [...userKeys.lists(), params] as const,
	details: () => [...userKeys.all(), "detail"] as const,
	detail: (id: string) => [...userKeys.details(), id] as const,
}
```

- [ ] **Step 3: Write src/services/users/requests.ts**

```typescript
import { http } from "@lib/http"
import type { ApiResponse, PaginatedData } from "@features/shared"
import type { CreateUserInput, ListUsersParams, UpdateUserInput, User } from "./types"

export const getUsers = (params?: ListUsersParams) =>
	http.get("users", { searchParams: params as Record<string, string> }).json<ApiResponse<PaginatedData<User>>>()

export const getUser = (id: string) => http.get(`users/${id}`).json<ApiResponse<User>>()

export const createUser = (data: CreateUserInput) =>
	http.post("users", { json: data }).json<ApiResponse<User>>()

export const updateUser = ({ id, data }: UpdateUserInput) =>
	http.patch(`users/${id}`, { json: data }).json<ApiResponse<User>>()

export const deleteUser = (id: string) => http.delete(`users/${id}`).json<ApiResponse<void>>()
```

- [ ] **Step 4: Write src/services/users/hooks.ts**

```typescript
"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createUser, deleteUser, getUser, getUsers, updateUser } from "./requests"
import { userKeys } from "./query-keys"
import type { CreateUserInput, ListUsersParams, UpdateUserInput } from "./types"

export const useGetUsers = (params?: ListUsersParams) =>
	useQuery({
		queryKey: userKeys.list(params ?? {}),
		queryFn: () => getUsers(params),
	})

export const useGetUser = (id: string) =>
	useQuery({
		queryKey: userKeys.detail(id),
		queryFn: () => getUser(id),
	})

export const useCreateUser = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (data: CreateUserInput) => createUser(data),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	})
}

export const useUpdateUser = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (input: UpdateUserInput) => updateUser(input),
		onSuccess: (_data, { id }) => queryClient.invalidateQueries({ queryKey: userKeys.detail(id) }),
	})
}

export const useDeleteUser = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (id: string) => deleteUser(id),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	})
}
```

- [ ] **Step 5: Write src/services/users/index.ts**

```typescript
export * from "./types"
export * from "./query-keys"
export * from "./requests"
export * from "./hooks"
```

- [ ] **Step 6: Update src/services/index.ts**

```typescript
export * from "./users"
```

- [ ] **Step 7: Commit**

```bash
git add src/services
git commit -m "feat: add users service layer with TanStack Query hooks"
```

---

## Task 11: Home feature + app pages

**Context:** Current `src/features/home/` has a `pages/` directory (TanStack Router pattern). Replace with Next.js `components/` pattern. Pages live in `app/`.

**Files:**
- Delete: `src/features/home/pages/`
- Create: `src/features/home/components/hero.tsx`
- Modify: `src/features/home/index.ts`
- Create: `app/(app)/page.tsx`
- Create: `app/(auth)/sign-in/page.tsx`
- Create: `app/(auth)/sign-up/page.tsx`

- [ ] **Step 1: Remove TanStack Router pages from home feature**

```bash
rm -rf src/features/home/pages
```

- [ ] **Step 2: Write src/features/home/components/hero.tsx**

```typescript
import { Button } from "@components/ui/button"

export function Hero() {
	return (
		<main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
			<h1 className="text-4xl font-bold tracking-tight">boilerplate-next</h1>
			<p className="text-muted-foreground max-w-md text-center">
				Next.js 15 + tRPC + Prisma + next-auth. Feature-based architecture.
			</p>
			<Button>Get Started</Button>
		</main>
	)
}
```

- [ ] **Step 3: Update src/features/home/index.ts**

```typescript
export { Hero } from "./components/hero"
```

- [ ] **Step 4: Create app route directories**

```bash
mkdir -p "app/(app)" "app/(auth)/sign-in" "app/(auth)/sign-up"
```

- [ ] **Step 5: Write app/(app)/page.tsx**

```typescript
import { Hero } from "@features/home"

export default function HomePage() {
	return <Hero />
}
```

- [ ] **Step 6: Write app/(auth)/sign-in/page.tsx**

```typescript
import { signIn } from "@server/auth"
import { Button } from "@components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card"

export default function SignInPage() {
	return (
		<main className="flex min-h-screen items-center justify-center">
			<Card className="w-80">
				<CardHeader>
					<CardTitle>Sign In</CardTitle>
				</CardHeader>
				<CardContent>
					<form
						action={async () => {
							"use server"
							await signIn("github", { redirectTo: "/" })
						}}
					>
						<Button type="submit" className="w-full">
							Sign in with GitHub
						</Button>
					</form>
				</CardContent>
			</Card>
		</main>
	)
}
```

- [ ] **Step 7: Write app/(auth)/sign-up/page.tsx**

```typescript
import { signIn } from "@server/auth"
import { Button } from "@components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card"

export default function SignUpPage() {
	return (
		<main className="flex min-h-screen items-center justify-center">
			<Card className="w-80">
				<CardHeader>
					<CardTitle>Create Account</CardTitle>
				</CardHeader>
				<CardContent>
					<form
						action={async () => {
							"use server"
							await signIn("github", { redirectTo: "/" })
						}}
					>
						<Button type="submit" className="w-full">
							Continue with GitHub
						</Button>
					</form>
				</CardContent>
			</Card>
		</main>
	)
}
```

- [ ] **Step 8: Commit**

```bash
git add src/features/home app
git commit -m "feat: add home feature and auth pages for Next.js App Router"
```

---

## Task 12: Biome + ESLint config update

**Context:** `biome.json` already exists (v2.5.1, double quotes, tab indent). Add `eslint.config.mjs` for Next.js rules. Update `.env.example`.

**Files:**
- Modify: `biome.json` (minor: ensure Next.js build output ignored)
- Create: `eslint.config.mjs`
- Modify: `.env.example`
- Modify: `.husky/pre-push` (add type-check)

- [ ] **Step 1: Verify biome.json ignores .next**

Check `biome.json` for an `ignore` or `files.ignore` entry. If missing, add:

```json
{
  "files": {
    "ignoreUnknown": false,
    "ignore": [".next", "node_modules", "src/routeTree.gen.ts"]
  }
}
```

- [ ] **Step 2: Write eslint.config.mjs**

```javascript
import { dirname } from "path"
import { fileURLToPath } from "url"
import { FlatCompat } from "@eslint/eslintrc"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({ baseDirectory: __dirname })

const eslintConfig = [...compat.extends("next/core-web-vitals", "next/typescript")]

export default eslintConfig
```

- [ ] **Step 3: Remove old eslint.config.js (Vite version)**

```bash
rm -f eslint.config.js
```

- [ ] **Step 4: Update .env.example**

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/boilerplate"

# Next Auth
AUTH_SECRET="your-secret-here"
AUTH_GITHUB_ID="your-github-id"
AUTH_GITHUB_SECRET="your-github-secret"

# Public
NEXT_PUBLIC_API_URL="/api"

# AI (optional)
OPENAI_API_KEY="sk-..."

# Feature Flags (optional)
FLAGS_SECRET="your-flags-secret"
```

- [ ] **Step 5: Update .husky/pre-push to run type-check**

```bash
echo "pnpm type-check" > .husky/pre-push
```

- [ ] **Step 6: Commit**

```bash
git add biome.json eslint.config.mjs .env.example .husky/pre-push
git commit -m "chore: update Biome and ESLint config for Next.js"
```

---

## Task 13: Test config migration

**Context:** Current vitest.config.ts targets jsdom and resolves Vite aliases. Playwright base URL is `localhost:5173`. Update both.

**Files:**
- Modify: `vitest.config.ts`
- Modify: `playwright.config.ts`
- Modify: `src/tests/lib/utils.test.ts` → move to `tests/unit/lib/utils.test.ts`
- Modify: `src/tests/e2e/home.e2e.ts` → move to `tests/e2e/home.e2e.ts`

- [ ] **Step 1: Rewrite vitest.config.ts**

```typescript
import { defineConfig } from "vitest/config"
import { resolve } from "path"

export default defineConfig({
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./vitest.setup.ts"],
		include: ["tests/unit/**/*.test.ts", "tests/unit/**/*.test.tsx"],
		coverage: {
			provider: "v8",
			exclude: ["node_modules", ".next", "tests/e2e"],
		},
	},
	resolve: {
		alias: {
			"@": resolve(__dirname, "src"),
			"@components": resolve(__dirname, "src/components"),
			"@features": resolve(__dirname, "src/features"),
			"@config": resolve(__dirname, "src/config"),
			"@lib": resolve(__dirname, "src/lib"),
			"@services": resolve(__dirname, "src/services"),
			"@server": resolve(__dirname, "src/server"),
		},
	},
})
```

- [ ] **Step 2: Rewrite playwright.config.ts**

```typescript
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
	testDir: "./tests/e2e",
	testMatch: "**/*.e2e.ts",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	use: {
		baseURL: "http://localhost:3000",
		trace: "on-first-retry",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "pnpm dev",
		url: "http://localhost:3000",
		reuseExistingServer: !process.env.CI,
	},
})
```

- [ ] **Step 3: Move tests to new location**

```bash
mkdir -p tests/unit/lib tests/unit/features/shared/hooks tests/e2e
mv src/tests/lib/utils.test.ts tests/unit/lib/utils.test.ts
mv src/tests/features/shared/hooks/useLocalStorage.test.ts tests/unit/features/shared/hooks/useLocalStorage.test.ts
mv src/tests/e2e/home.e2e.ts tests/e2e/home.e2e.ts
rm -rf src/tests
```

- [ ] **Step 4: Update home.e2e.ts base URL reference**

```bash
# Playwright uses baseURL from config so no file change needed.
# Verify the test doesn't hardcode localhost:5173:
grep "5173" tests/e2e/home.e2e.ts
```

Expected: no output. If hardcoded, replace with relative paths.

- [ ] **Step 5: Run unit tests**

```bash
pnpm test:run
```

Expected: all existing tests pass.

- [ ] **Step 6: Commit**

```bash
git add vitest.config.ts playwright.config.ts tests
git commit -m "chore: migrate test config and move tests to /tests directory"
```

---

## Task 14: Update docs

**Files:**
- Modify: `src/docs/architecture.md`
- Modify: `src/docs/conventions.md`
- Modify: `README.md`

- [ ] **Step 1: Rewrite src/docs/architecture.md**

````markdown
# Architecture

## Layer Diagram

```
app/                  — Next.js pages, layouts, API routes (App Router)
↓
src/features/         — Domain-driven (components, hooks, schemas per feature)
↓
src/services/         — Client API layer (requests, hooks, query-keys, types)
↓
src/server/           — Server-only (tRPC routers, Prisma, next-auth)
↓
src/lib/              — Singletons (http, queryClient, trpc, ai, utils)
↓
src/config/           — Validated env vars (Zod)
```

## State Management

- **Server/cache:** TanStack Query via hooks in `src/services/<feature>/hooks.ts`
- **tRPC:** use `trpc.<router>.<procedure>.useQuery()` for fullstack type-safe calls
- **Global client:** Zustand `useAppStore` in `src/features/shared/store`
- **Local:** `useState`
- **Persisted:** `useLocalStorage` hook

## Services Pattern

Each feature service exports:
- `types.ts` — request/response interfaces
- `query-keys.ts` — typed key factories
- `requests.ts` — pure ky HTTP functions (no React, no hooks)
- `hooks.ts` — useQuery/useMutation wrappers (requires `"use client"`)
- `index.ts` — barrel re-export

Use services for external REST API calls. Use tRPC for internal fullstack type-safe calls.

## tRPC Pattern

Add routers in `src/server/trpc/routers/`. Register in `appRouter` in `routers/app.ts`.
Access client-side via `trpc.<router>.<procedure>`.

## RSC vs Client Components

- Default: Server Component (no `"use client"`)
- Add `"use client"` only when: hooks, event handlers, browser APIs, Zustand, TanStack Query hooks
- Never import from `src/server/` in client components
````

- [ ] **Step 2: Update src/docs/conventions.md naming table**

````markdown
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

## Rules

- Never use relative paths — always use `@` aliases
- Never import internals of a feature: `@features/home` ✅, `@features/home/components/Hero` ❌
- `services/requests.ts` must be pure functions (no React hooks)
- `"use client"` only where strictly needed (hooks, event handlers, browser APIs)
- Forms: always `useZodForm` — never bare `useForm`
- Types inferred from Zod schemas: `z.infer<typeof schema>`
- Server-only code lives in `src/server/` — never import in client components
- Arrow functions only — no `function` declarations (except Next.js page exports which require `export default function`)
````

- [ ] **Step 3: Update README.md**

```markdown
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

## Structure

See `src/docs/architecture.md` for layer diagram and conventions.
```

- [ ] **Step 4: Commit**

```bash
git add src/docs README.md
git commit -m "docs: update architecture and conventions for Next.js"
```

---

## Verification

- [ ] `pnpm dev` → app loads on `http://localhost:3000`, no errors in terminal
- [ ] `pnpm type-check` → 0 errors
- [ ] `pnpm lint` → 0 Biome + ESLint errors
- [ ] `pnpm test:run` → all unit tests pass
- [ ] `http://localhost:3000` → Hero component renders
- [ ] `http://localhost:3000/sign-in` → Sign in card renders
- [ ] `http://localhost:3000/api/trpc` → returns tRPC not-found JSON (not 500)
- [ ] `pnpm build` → successful production build, 0 TS errors
