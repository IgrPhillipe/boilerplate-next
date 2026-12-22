"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createTRPCClient } from "@trpc/client";
import { useState } from "react";

import { TRPCProvider } from "@/lib/trpc";
import { buildTrpcLink } from "@/lib/trpcLink";
import type { AppRouter } from "@/server/trpc/routers/app";

export const TrpcProvider = ({ children }: { children: React.ReactNode }) => {
	const queryClient = useQueryClient();
	const [trpcClient] = useState(() =>
		createTRPCClient<AppRouter>({ links: [buildTrpcLink()] }),
	);

	return (
		<TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
			{children}
		</TRPCProvider>
	);
};
