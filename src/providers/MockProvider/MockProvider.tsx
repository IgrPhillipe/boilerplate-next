"use client";

import { useEffect, useState } from "react";

import { AppConfig } from "@/config";

/** With mocking on, renders the page only once the mock worker answers. */
export const MockProvider = ({ children }: { children: React.ReactNode }) => {
	const [isReady, setReady] = useState(!AppConfig.API_MOCKING);

	useEffect(() => {
		// Both literal checks drop the import: `window` from the server bundle,
		// where msw/browser doesn't resolve, and NODE_ENV from a production build.
		if (
			typeof window !== "undefined" &&
			process.env.NODE_ENV !== "production" &&
			AppConfig.API_MOCKING
		) {
			import("@/mocks/browser")
				.then(({ workerReady }) => workerReady)
				.catch((error: unknown) => {
					console.error("[MSW] Mocking disabled:", error);
				})
				.finally(() => setReady(true));
		}
	}, []);

	return isReady && children;
};
