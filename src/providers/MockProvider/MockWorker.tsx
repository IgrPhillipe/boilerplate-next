"use client";

import { useEffect } from "react";

import { markMocksReady } from "@/mocks/ready";

// Strict Mode runs effects twice in development; MSW 3 throws on a second start.
let started = false;

export const MockWorker = () => {
	useEffect(() => {
		if (started) return;
		started = true;

		import("@/mocks/browser")
			.then(({ startWorker }) => startWorker())
			.then(() => {
				// The test app waits for this before it relies on a mock.
				document.documentElement.dataset.mockWorker = "ready";
			})
			.catch((error: unknown) => {
				console.error("[MSW] Mocking disabled:", error);
			})
			// Either way the waiting calls go out, to the mocks or to the real API.
			.finally(markMocksReady);
	}, []);

	return null;
};
