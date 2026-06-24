"use client";

import { QueryProvider } from "../QueryProvider";
import { TrpcProvider } from "../TrpcProvider";

export function Providers({ children }: { children: React.ReactNode }) {
	return (
		<TrpcProvider>
			<QueryProvider>{children}</QueryProvider>
		</TrpcProvider>
	);
}
