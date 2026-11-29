import ky from "ky";

import { AppConfig } from "@/config";

export const http = ky.create({
	prefix: AppConfig.API_URL,
	// Resolve a relative API_URL (the default "/api") against the current page.
	// Browsers do this on their own; jsdom and other DOM shims need it spelled out.
	baseUrl: globalThis.location?.href,
	timeout: 30_000,
	retry: {
		limit: 2,
		methods: ["get"],
	},
});
