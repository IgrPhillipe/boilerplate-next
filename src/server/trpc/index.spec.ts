import {
	createCallerFactory,
	createTRPCRouter,
	protectedProcedure,
	publicProcedure,
} from "@server/trpc";
import { describe, expect, test } from "vitest";
import { z } from "zod";

import { buildContext, buildSession } from "@/tests/fixtures/session";
import { callOverHttp } from "@/tests/fixtures/trpc";

const router = createTRPCRouter({
	whoAmI: protectedProcedure.query(({ ctx }) => ctx.session.user?.id),
	greet: publicProcedure
		.input(z.object({ name: z.string().min(1) }))
		.query(({ input }) => `Hello, ${input.name}`),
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

		await expect(caller.whoAmI()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});

	test("the call is refused as UNAUTHORIZED when the session has no user", async () => {
		const session = { ...buildSession(), user: undefined };
		const caller = createCaller(buildContext(session));

		await expect(caller.whoAmI()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});
});

describe("callOverHttp", () => {
	test("the response carries the result when the call succeeds", async () => {
		const request = { router, path: "greet", input: { name: "Ana" } };

		const response = await callOverHttp(request);

		expect(response).toMatchObject({ status: 200, data: "Hello, Ana" });
	});

	test("the response carries the session user when the caller is signed in", async () => {
		const session = buildSession({ id: "user-9" });
		const request = { router, path: "whoAmI", input: undefined, session };

		const response = await callOverHttp(request);

		expect(response).toMatchObject({ status: 200, data: "user-9" });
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
