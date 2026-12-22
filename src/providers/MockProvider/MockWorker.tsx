"use client";

import type { UnhandledFrameHandle } from "msw";
import { useEffect } from "react";

import { markMocksReady } from "@/mocks/ready";

// An /api call with no mock handler is a bug, so it fails loudly. The real
// routes (/api/auth, /api/trpc), Next's assets and its HMR socket pass through.
const UNMOCKED_API = /^\/api\/(?!auth\/|trpc\/)/;

const onUnhandledFrame: UnhandledFrameHandle = ({ frame, defaults }) => {
	if (frame.protocol !== "http") return;
	const { request } = frame.data as { request: Request };
	if (UNMOCKED_API.test(new URL(request.url).pathname)) defaults.error();
};

// Strict Mode runs effects twice in development; MSW 3 throws on a second start.
let started = false;

export const MockWorker = () => {
	useEffect(() => {
		if (started) return;
		started = true;

		import("@/mocks/browser")
			.then(({ worker }) => worker.start({ onUnhandledFrame }))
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
