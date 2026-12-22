import { TRPCError } from "@trpc/server";
import { memoryAdapter } from "better-auth/adapters/memory";
import { describe, expect, test } from "vitest";
import { z } from "zod";

import {
	createCallerFactory,
	createTRPCRouter,
	protectedProcedure,
	publicProcedure,
} from "@/server/trpc";
import { buildTestAuth, signIn } from "@/tests/fixtures/auth";
import { buildContext, buildSession } from "@/tests/fixtures/session";
import { callOverHttp } from "@/tests/fixtures/trpc";

const router = createTRPCRouter({
	whoAmI: protectedProcedure.query(({ ctx }) => ctx.session.user.id),
	greet: publicProcedure
		.input(z.object({ name: z.string().min(1) }))
		.query(({ input }) => `Hello, ${input.name}`),
	crash: publicProcedure.query(() => {
		throw new Error("connect ECONNREFUSED db.internal:5432");
	}),
	badOutput: publicProcedure
		.output(z.object({ total: z.number() }))
		.query(() => ({ total: "secret-value" as unknown as number })),
	gateway: publicProcedure.query(() => {
		throw new TRPCError({
			code: "BAD_GATEWAY",
			cause: new Error("GET https://billing.internal/x?apiKey=fake-key"),
		});
	}),
	wrappedGateway: publicProcedure.query(() => {
		const inner = new Error("GET https://billing.internal/x?apiKey=fake-key");
		throw new TRPCError({
			code: "BAD_GATEWAY",
			cause: new Error(inner.message, { cause: inner }),
		});
	}),
	textCause: publicProcedure.query(() => {
		throw new TRPCError({
			code: "SERVICE_UNAVAILABLE",
			cause: "connect ECONNREFUSED db.internal:5432",
		});
	}),
	strictParser: publicProcedure
		.input((value: unknown): string => {
			throw new Error(`cannot read billing.internal ${typeof value}`);
		})
		.query(({ input }) => input),
	cycle: publicProcedure.query(() => {
		const first = new Error("billing.internal failed");
		first.cause = new Error("retry failed", { cause: first });
		throw new TRPCError({ code: "BAD_GATEWAY", cause: first });
	}),
	conflict: publicProcedure.query(() => {
		throw new TRPCError({ code: "CONFLICT", message: "Already taken" });
	}),
});
const createCaller = createCallerFactory(router);

describe("protectedProcedure", () => {
	test("the call runs with the session user when there is a session", async () => {
		const caller = createCaller(buildContext(buildSession({ id: "user-7" })));

		const userId = await caller.whoAmI();

		expect(userId).toBe("user-7");
	});

	test("the call is refused as UNAUTHORIZED when there is no session", async () => {
		const caller = createCaller(buildContext(null));

		const call = caller.whoAmI();

		await expect(call).rejects.toMatchObject({ code: "UNAUTHORIZED" });
	});
});

describe("callOverHttp", () => {
	test("the response carries the result when the call succeeds", async () => {
		const request = { router, path: "greet", input: { name: "Ana" } };

		const response = await callOverHttp(request);

		expect(response).toMatchObject({ status: 200, data: "Hello, Ana" });
	});
});

describe("createContext", () => {
	test("the call runs as the user of the session cookie when the request carries one", async () => {
		const auth = buildTestAuth();
		const { headers, user } = await signIn(auth);
		const request = { router, path: "whoAmI", input: undefined, headers, auth };

		const response = await callOverHttp(request);

		expect(response).toMatchObject({ status: 200, data: user.id });
	});

	test("the call is refused as UNAUTHORIZED when the cookie is signed with another secret", async () => {
		const database = memoryAdapter({
			user: [],
			session: [],
			account: [],
			verification: [],
		});
		const forger = buildTestAuth({
			database,
			secret: "another-fake-secret-for-tests-0123456789",
		});
		const { headers } = await signIn(forger);
		const auth = buildTestAuth({ database });
		const request = { router, path: "whoAmI", input: undefined, headers, auth };

		const response = await callOverHttp(request);

		expect(response.status).toBe(401);
	});
});

describe("errorFormatter", () => {
	test("the error lists the invalid field when the input fails validation", async () => {
		const request = { router, path: "greet", input: { name: "" } };

		const { status, error } = await callOverHttp(request);

		expect(status).toBe(400);
		expect(error?.data.zodError?.fieldErrors).toHaveProperty("name");
	});

	test("the error has no field list when it is not a validation error", async () => {
		const request = { router, path: "whoAmI", input: undefined };

		const { status, error } = await callOverHttp(request);

		expect(status).toBe(401);
		expect(error?.data).toMatchObject({ code: "UNAUTHORIZED", zodError: null });
	});
});

describe("internal errors", () => {
	test("a 500 reaches the client with a generic message and no stack", async () => {
		const request = { router, path: "crash", input: undefined };

		const { status, error } = await callOverHttp(request);

		expect(status).toBe(500);
		expect(error?.message).toBe("Internal server error");
		expect(error?.data).not.toHaveProperty("stack");
		expect(JSON.stringify(error)).not.toContain("ECONNREFUSED");
	});

	test("an output that fails validation reaches the client with no field list", async () => {
		const request = { router, path: "badOutput", input: undefined };

		const { status, error } = await callOverHttp(request);

		expect(status).toBe(500);
		expect(error?.data.zodError).toBeNull();
		expect(error?.message).toBe("Internal server error");
	});

	test.each([
		{ path: "gateway", message: "Bad gateway" },
		{ path: "wrappedGateway", message: "Bad gateway" },
		{ path: "textCause", message: "Service unavailable" },
		{ path: "strictParser", message: "Bad request" },
		{ path: "cycle", message: "Bad gateway" },
	])(
		'"$path", which has only its cause\'s message, reaches the client as "$message"',
		async ({ path, message }) => {
			const request = { router, path, input: "x" };

			const { error } = await callOverHttp(request);

			expect(error?.message).toBe(message);
			expect(JSON.stringify(error)).not.toMatch(/internal|fake-key/);
		},
	);

	test("another error keeps its message", async () => {
		const request = { router, path: "conflict", input: undefined };

		const { status, error } = await callOverHttp(request);

		expect(status).toBe(409);
		expect(error?.message).toBe("Already taken");
	});
});
