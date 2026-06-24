"use client"

import { httpBatchLink } from "@trpc/client"
import superjson from "superjson"
import { useState } from "react"
import { queryClient } from "@lib/query-client"
import { trpc } from "@lib/trpc"

export function TrpcProvider({ children }: { children: React.ReactNode }) {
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
			{children}
		</trpc.Provider>
	)
}
