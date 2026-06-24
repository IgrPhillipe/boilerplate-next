"use client"

import { TrpcProvider } from "../TrpcProvider"
import { QueryProvider } from "../QueryProvider"

export function Providers({ children }: { children: React.ReactNode }) {
	return (
		<TrpcProvider>
			<QueryProvider>{children}</QueryProvider>
		</TrpcProvider>
	)
}
