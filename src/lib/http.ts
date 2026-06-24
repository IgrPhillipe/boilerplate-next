import { config } from "@config";
import ky from "ky";

export const http = ky.create({
	prefix: config.NEXT_PUBLIC_API_URL,
	timeout: 30_000,
	retry: {
		limit: 2,
		methods: ["get"],
	},
});
