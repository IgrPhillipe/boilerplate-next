"use client";

import { queryClient } from "@lib/query-client";
import { trpc } from "@lib/trpc";
import { httpBatchLink } from "@trpc/client";
import { useState } from "react";
import superjson from "superjson";

export const TrpcProvider = ({ children }: { children: React.ReactNode }) => {
	const [trpcClient] = useState(() =>
		trpc.createClient({
			links: [
				httpBatchLink({
					url: "/api/trpc",
					transformer: superjson,
				}),
			],
		}),
	);

	return (
		<trpc.Provider client={trpcClient} queryClient={queryClient}>
			{children}
		</trpc.Provider>
	);
};
