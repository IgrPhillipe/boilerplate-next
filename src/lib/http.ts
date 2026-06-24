import ky from "ky"
import { config } from "@config"

export const http = ky.create({
	prefixUrl: config.NEXT_PUBLIC_API_URL,
	timeout: 30_000,
	retry: {
		limit: 2,
		methods: ["get"],
	},
})
