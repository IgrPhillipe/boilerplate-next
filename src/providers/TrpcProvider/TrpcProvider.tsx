"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { useState } from "react";
import superjson from "superjson";

import { TRPCProvider } from "@/lib/trpc";
import { trpcUrl } from "@/lib/trpcUrl";
import type { AppRouter } from "@/server/trpc/routers/app";

export const TrpcProvider = ({ children }: { children: React.ReactNode }) => {
	const queryClient = useQueryClient();
	const [trpcClient] = useState(() =>
		createTRPCClient<AppRouter>({
			links: [
				httpBatchLink({
					url: trpcUrl(),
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
