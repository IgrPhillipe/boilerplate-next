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

	test("linking a GitHub account that another user already has is refused", async () => {
		const link = { providerId: "github", accountId: "1001" };
		await db.user.create({
			data: {
				email: "caio@example.test",
				accounts: { create: { id: "account-1", ...link } },
			},
		});

		const linking = db.user.create({
			data: {
				email: "davi@example.test",
				accounts: { create: { id: "account-2", ...link } },
			},
		});

		await expect(linking).rejects.toMatchObject({ code: "P2002" });
	});

	test("deleting a user deletes its accounts and sessions", async () => {
		const user = await db.user.create({
			data: {
				email: "bia@example.test",
				accounts: {
					create: { id: "account-3", providerId: "github", accountId: "1003" },
				},
				sessions: {
					create: {
						id: "session-1",
						token: "fake-session-token",
						expiresAt: new Date(),
					},
				},
			},
		});

		await db.user.delete({ where: { id: user.id } });

		const where = { userId: user.id };
		expect(await db.account.count({ where })).toBe(0);
		expect(await db.session.count({ where })).toBe(0);
	});
});
