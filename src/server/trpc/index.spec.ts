import { TRPCError } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { expect, test, vi } from "vitest";
import { z } from "zod";

import {
	createTRPCRouter,
	protectedProcedure,
	publicProcedure,
} from "@/server/trpc";
import type { Context } from "@/server/trpc/context";
import { logTrpcError } from "@/server/trpc/logTrpcError";

const LEAK = "connect postgresql://app:fake-password@db.internal";

const router = createTRPCRouter({
	private: protectedProcedure.query(() => "private data"),
	greet: publicProcedure
		.input(z.object({ name: z.string().min(1) }))
		.query(({ input }) => input.name),
	crash: publicProcedure.query(() => {
		throw new Error(LEAK);
	}),
	gateway: publicProcedure.query(() => {
		throw new TRPCError({ code: "BAD_GATEWAY", cause: new Error(LEAK) });
	}),
	conflict: publicProcedure.query(() => {
		throw new TRPCError({ code: "CONFLICT", message: "Already taken" });
	}),
});

/** What a signed-out client gets from the same adapter as `/api/trpc`. */
const call = async (path: string) => {
	const input = encodeURIComponent(JSON.stringify({ json: { name: "" } }));
	const response = await fetchRequestHandler({
		endpoint: "/api/trpc",
		req: new Request(`http://app.test/api/trpc/${path}?input=${input}`),
		router,
		createContext: () => ({ session: null }) as Context,
		onError: logTrpcError,
	});
	return { status: response.status, body: await response.text() };
};

test.each([
	{ path: "private", status: 401, message: "UNAUTHORIZED" },
	{ path: "greet", status: 400, message: '"fieldErrors":{"name":' },
	{ path: "crash", status: 500, message: "Internal server error" },
	{ path: "gateway", status: 502, message: "Bad gateway" },
	{ path: "conflict", status: 409, message: "Already taken" },
])(
	'"$path" answers $status with $message and nothing internal',
	async ({ path, status, message }) => {
		vi.spyOn(console, "error").mockReturnValue();
		vi.spyOn(console, "warn").mockReturnValue();

		const response = await call(path);

		expect(response.status).toBe(status);
		expect(response.body).toContain(message);
		expect(response.body).not.toMatch(/fake-password|"stack"/);
	},
);

test("the log of a 500 says where it was thrown and leaves its message out", async () => {
	const log = vi.spyOn(console, "error").mockReturnValue();

	await call("crash");

	const [line] = log.mock.lastCall as [string];
	expect(line).toContain('"path":"crash"');
	expect(line).toContain("index.spec.ts");
	expect(line).not.toContain("fake-password");
});
