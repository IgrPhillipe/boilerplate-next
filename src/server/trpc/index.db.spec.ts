import {
	createCallerFactory,
	createTRPCRouter,
	protectedProcedure,
} from "@server/trpc";
import { afterAll, describe, expect, test } from "vitest";

import { buildDb } from "@/tests/fixtures/db";
import { buildContext, buildSession } from "@/tests/fixtures/session";

const router = createTRPCRouter({
	userCount: protectedProcedure.query(({ ctx }) => ctx.db.user.count()),
});
const createCaller = createCallerFactory(router);
const db = buildDb();
afterAll(() => db.$disconnect());

describe("protectedProcedure", () => {
	test("the call reads the database when there is a session", async () => {
		await db.user.create({ data: { email: "caio@example.test" } });
		const caller = createCaller(buildContext(buildSession(), db));

		const count = await caller.userCount();

		expect(count).toBe(1);
	});

	test("the call is refused before it reads the database when there is no session", async () => {
		const caller = createCaller(buildContext(null, db));

		const counting = caller.userCount();

		await expect(counting).rejects.toMatchObject({ code: "UNAUTHORIZED" });
	});
});
