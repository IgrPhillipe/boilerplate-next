"use client";

import dynamic from "next/dynamic";

import { AppConfig } from "@/config";

// msw/browser cannot be resolved for the server, so the worker is client-only.
// The literal NODE_ENV check lets a production build drop the worker and msw.
const MockWorker =
	process.env.NODE_ENV === "production"
		? undefined
		: dynamic(() => import("./MockWorker").then((mod) => mod.MockWorker), {
				ssr: false,
			});

/**
 * The page renders as usual, so server redirects keep their status; the calls
 * made through `http` wait for the worker (`@/mocks/ready`).
 */
export const MockProvider = ({ children }: { children: React.ReactNode }) => (
	<>
		{AppConfig.API_MOCKING && MockWorker && <MockWorker />}
		{children}
	</>
);
