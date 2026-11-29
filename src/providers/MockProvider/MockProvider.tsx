"use client";

import dynamic from "next/dynamic";

// msw/browser cannot be resolved for the server, so the worker is client-only.
const MockWorker = dynamic(
	() => import("./MockWorker").then((mod) => mod.MockWorker),
	{ ssr: false },
);

export const MockProvider = ({ children }: { children: React.ReactNode }) => (
	<>
		{process.env.NODE_ENV === "development" && <MockWorker />}
		{children}
	</>
);
