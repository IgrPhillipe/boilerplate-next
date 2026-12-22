import { describe, expect, test } from "vitest";

import { readDatabaseUrl } from "@/config/database";
import { SERVER_ENV } from "@/tests/fixtures/env";

describe("readDatabaseUrl", () => {
	test("the user and the password are encoded in the URL", () => {
		const env = { ...SERVER_ENV, DB_USER: "a@b", DB_PASSWORD: "p@ss:/#?%" };

		const url = new URL(readDatabaseUrl(env) ?? "");

		expect(url.host).toBe("localhost:5432");
		expect(decodeURIComponent(url.username)).toBe("a@b");
		expect(decodeURIComponent(url.password)).toBe("p@ss:/#?%");
	});

	test("the database name is encoded in the URL", () => {
		const env = { ...SERVER_ENV, DB_NAME: "re view 100%" };

		const url = new URL(readDatabaseUrl(env) ?? "");

		expect(decodeURIComponent(url.pathname)).toBe("/re view 100%");
	});

	test.each(["DB_USER", "DB_PASSWORD", "DB_HOST", "DB_PORT", "DB_NAME"])(
		"there is no URL when %s is blank",
		(name) => {
			const env = { ...SERVER_ENV, [name]: " " };

			const url = readDatabaseUrl(env);

			expect(url).toBeUndefined();
		},
	);

	test("there is no URL when a variable is not set at all", () => {
		const env = { ...SERVER_ENV, DB_NAME: undefined };

		const url = readDatabaseUrl(env);

		expect(url).toBeUndefined();
	});
});
