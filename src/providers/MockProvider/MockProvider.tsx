"use client";

import { useEffect } from "react";

export const MockProvider = ({ children }: { children: React.ReactNode }) => {
	useEffect(() => {
		if (process.env.NODE_ENV === "development") {
			import("@/mocks/browser").then(({ worker }) =>
				worker.start({ onUnhandledRequest: "bypass" }),
			);
		}
	}, []);

	return <>{children}</>;
};
