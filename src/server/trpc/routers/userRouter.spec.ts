import { describe, expect, test } from "vitest";

import { createCallerFactory } from "@/server/trpc";
import { appRouter } from "@/server/trpc/routers/app";
import { buildTestAuth, signIn } from "@/tests/fixtures/auth";
import { buildContext, buildSession } from "@/tests/fixtures/session";
import { callOverHttp } from "@/tests/fixtures/trpc";

const createCaller = createCallerFactory(appRouter);

describe("user.me", () => {
	test("the profile holds only the public fields of the signed-in user", async () => {
		const session = buildSession({ id: "user-7" });
		const user = { ...session.user, passwordHash: "fake-hash" };
		const caller = createCaller(buildContext({ ...session, user }));

		const profile = await caller.user.me();

		expect(profile).toEqual({
			id: "user-7",
			name: "Test User",
			email: "user-7@example.test",
			image: null,
		});
	});

	test("the profile is the one of the session cookie's user", async () => {
		const auth = buildTestAuth();
		await signIn(auth, { email: "ana@example.test" });
		const { headers, user } = await signIn(auth, { email: "bia@example.test" });
		const request = { router: appRouter, path: "user.me", input: undefined };

		const response = await callOverHttp({ ...request, headers, auth });

		expect(response).toMatchObject({
			status: 200,
			data: { id: user.id, email: "bia@example.test" },
		});
	});

	test("the profile is refused as UNAUTHORIZED when nobody is signed in", async () => {
		const request = { router: appRouter, path: "user.me", input: undefined };

		const response = await callOverHttp(request);

		expect(response).toMatchObject({
			status: 401,
			error: { data: { code: "UNAUTHORIZED" } },
		});
		expect(response.data).toBeUndefined();
	});
});
