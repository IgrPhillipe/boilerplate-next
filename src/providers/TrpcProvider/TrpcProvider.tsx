"use client";

import { queryClient } from "@lib/query-client";
import { TRPCProvider } from "@lib/trpc";
import type { AppRouter } from "@server/trpc/routers/app";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { useState } from "react";
import superjson from "superjson";

export const TrpcProvider = ({ children }: { children: React.ReactNode }) => {
	const [trpcClient] = useState(() =>
		createTRPCClient<AppRouter>({
			links: [
				httpBatchLink({
					url: "/api/trpc",
					transformer: superjson,
				}),
			],
		}),
	);

	return (
		<TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
			{children}
		</TRPCProvider>
	);
};
