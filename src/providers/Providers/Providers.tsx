"use client";

import { QueryProvider } from "../QueryProvider";
import { TrpcProvider } from "../TrpcProvider";

export const Providers = ({ children }: { children: React.ReactNode }) => (
	<TrpcProvider>
		<QueryProvider>{children}</QueryProvider>
	</TrpcProvider>
);
