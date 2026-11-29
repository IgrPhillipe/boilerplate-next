"use client";

import { useEffect } from "react";

// Strict Mode runs effects twice in development; MSW 3 throws on a second start.
let started = false;

export const MockWorker = () => {
	useEffect(() => {
		if (started) return;
		started = true;

		import("@/mocks/browser")
			.then(({ worker }) => worker.start({ onUnhandledFrame: "bypass" }))
			.catch((error: unknown) => {
				console.error("[MSW] Mocking disabled:", error);
			});
	}, []);

	return null;
};
