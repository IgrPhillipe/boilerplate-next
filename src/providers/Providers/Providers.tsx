"use client";

import { QueryProvider } from "@/providers/QueryProvider";
import { TrpcProvider } from "@/providers/TrpcProvider";

export const Providers = ({ children }: { children: React.ReactNode }) => (
	<TrpcProvider>
		<QueryProvider>{children}</QueryProvider>
	</TrpcProvider>
);
