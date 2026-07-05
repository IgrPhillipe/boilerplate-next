import ky from "ky";

import { AppConfig } from "@/config";

export const http = ky.create({
	prefix: AppConfig.API_URL,
	timeout: 30_000,
	retry: {
		limit: 2,
		methods: ["get"],
	},
});
