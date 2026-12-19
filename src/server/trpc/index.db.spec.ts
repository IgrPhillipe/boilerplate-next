import { prismaAdapter } from "better-auth/adapters/prisma";
import { afterAll, describe, expect, test } from "vitest";

import {
	createCallerFactory,
	createTRPCRouter,
	protectedProcedure,
} from "@/server/trpc";
import { buildTestAuth, signIn } from "@/tests/fixtures/auth";
import { buildDb } from "@/tests/fixtures/db";
import { buildContext, buildSession } from "@/tests/fixtures/session";
import { callOverHttp } from "@/tests/fixtures/trpc";

const router = createTRPCRouter({
	userCount: protectedProcedure.query(({ ctx }) => ctx.db.user.count()),
	myEmail: protectedProcedure.query(async ({ ctx }) => {
		const user = await ctx.db.user.findUniqueOrThrow({
			where: { id: ctx.session.user.id },
		});
		return user.email;
	}),
});
const createCaller = createCallerFactory(router);
const db = buildDb();
afterAll(() => db.$disconnect());
const auth = buildTestAuth({
	database: prismaAdapter(db, { provider: "postgresql" }),
});
const callMyEmail = (headers: Headers) =>
	callOverHttp({
		router,
		path: "myEmail",
		input: undefined,
		headers,
		auth,
		db,
	});

describe("protectedProcedure", () => {
	test("the call reads the database when there is a session", async () => {
		await db.user.create({ data: { email: "caio@example.test" } });
		const caller = createCaller(buildContext(buildSession(), db));

		const count = await caller.userCount();

		expect(count).toBe(1);
	});

	test("the call is refused when there is no session", async () => {
		const caller = createCaller(buildContext(null, db));

		const counting = caller.userCount();

		await expect(counting).rejects.toMatchObject({ code: "UNAUTHORIZED" });
	});
});

describe("createContext", () => {
	test("the call runs as the user whose session cookie the request carries", async () => {
		const { headers } = await signIn(auth, { email: "dora@example.test" });

		const response = await callMyEmail(headers);

		expect(response).toMatchObject({ status: 200, data: "dora@example.test" });
	});

	test("the call is refused as UNAUTHORIZED when the cookie is signed with another secret", async () => {
		const forger = buildTestAuth({
			database: prismaAdapter(db, { provider: "postgresql" }),
			secret: "another-fake-secret-for-tests-0123456789",
		});
		const { headers } = await signIn(forger, { email: "eva@example.test" });

		const response = await callMyEmail(headers);

		expect(response).toMatchObject({
			status: 401,
			error: { data: { code: "UNAUTHORIZED" } },
		});
	});

	test("the call is refused as UNAUTHORIZED when the user of the cookie was deleted", async () => {
		const { headers, user } = await signIn(auth, {
			email: "fabi@example.test",
		});
		await db.user.delete({ where: { id: user.id } });

		const response = await callMyEmail(headers);

		expect(response).toMatchObject({
			status: 401,
			error: { data: { code: "UNAUTHORIZED" } },
		});
	});
});
