"use client";

import { useEffect } from "react";

import { reloadWhenThawed } from "@/lib/reloadWhenThawed";
import { MockProvider } from "@/providers/MockProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { TrpcProvider } from "@/providers/TrpcProvider";

export const Providers = ({ children }: { children: React.ReactNode }) => {
	useEffect(reloadWhenThawed, []);

	return (
		<MockProvider>
			<QueryProvider>
				<TrpcProvider>{children}</TrpcProvider>
			</QueryProvider>
		</MockProvider>
	);
};
