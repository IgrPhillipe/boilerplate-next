import { expect, test } from "vitest";

import { parseServerEnv } from "@/config/server";
import { SERVER_ENV } from "@/tests/fixtures/env";

const production = { ...SERVER_ENV, NODE_ENV: "production" };

test("a complete environment is accepted in production", () => {
	const env = parseServerEnv(production);

	expect(env).toMatchObject({ ...production, DB_PORT: 5432 });
});

test.each(Object.keys(SERVER_ENV))("an empty %s is refused by name", (name) => {
	const parse = () => parseServerEnv({ ...production, [name]: "" });

	expect(parse).toThrow(name);
});

test.each([
	{ secret: "too-short", reason: "at least 32 characters" },
	{
		secret: "your-secret-here-padded-to-32-characters",
		reason: "is a placeholder",
	},
])("the secret $secret is refused in production", ({ secret, reason }) => {
	const parse = () =>
		parseServerEnv({ ...production, BETTER_AUTH_SECRET: secret });

	expect(parse).toThrow(reason);
});
