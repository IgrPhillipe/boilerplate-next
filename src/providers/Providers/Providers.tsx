"use client";

import { MockProvider } from "@/providers/MockProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { TrpcProvider } from "@/providers/TrpcProvider";

export const Providers = ({ children }: { children: React.ReactNode }) => (
	<MockProvider>
		<TrpcProvider>
			<QueryProvider>{children}</QueryProvider>
		</TrpcProvider>
	</MockProvider>
);
