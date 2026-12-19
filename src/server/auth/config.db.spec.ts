import { prismaAdapter } from "better-auth/adapters/prisma";
import { afterAll, describe, expect, test } from "vitest";

import { buildTestAuth, signIn } from "@/tests/fixtures/auth";
import { buildDb } from "@/tests/fixtures/db";

const db = buildDb();
afterAll(() => db.$disconnect());
const auth = buildTestAuth({
	database: prismaAdapter(db, { provider: "postgresql" }),
});

describe("buildAuthOptions", () => {
	test("signing in saves the session, and its cookie reads it back from the database", async () => {
		const { headers, user } = await signIn(auth, { email: "ana@example.test" });

		const session = await auth.api.getSession({ headers });

		expect(session?.user).toMatchObject({ id: user.id, email: user.email });
		expect(await db.session.count({ where: { userId: user.id } })).toBe(1);
	});

	test("signing out deletes the session from the database", async () => {
		const { headers, user } = await signIn(auth, { email: "bia@example.test" });

		await auth.api.signOut({ headers });

		expect(await auth.api.getSession({ headers })).toBeNull();
		expect(await db.session.count({ where: { userId: user.id } })).toBe(0);
	});
});
