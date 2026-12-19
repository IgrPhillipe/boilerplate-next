import { afterAll, describe, expect, test } from "vitest";

import { buildDb } from "@/tests/fixtures/db";

const db = buildDb();
afterAll(() => db.$disconnect());

describe("User", () => {
	test("saving a second user with the same email is refused", async () => {
		await db.user.create({ data: { email: "ana@example.test" } });

		const saving = db.user.create({ data: { email: "ana@example.test" } });

		await expect(saving).rejects.toMatchObject({ code: "P2002" });
	});

	test("deleting a user deletes its accounts and sessions", async () => {
		const user = await db.user.create({
			data: {
				email: "bia@example.test",
				accounts: {
					create: { type: "oauth", provider: "github", providerAccountId: "1" },
				},
				sessions: {
					create: { sessionToken: "fake-session-token", expires: new Date() },
				},
			},
		});

		await db.user.delete({ where: { id: user.id } });

		expect(await db.account.count()).toBe(0);
		expect(await db.session.count()).toBe(0);
	});
});
