// The production server of the last `pnpm build`, started with `next start`.
import { afterEach, describe, expect, test } from "vitest";

import { SERVER_ENV } from "@/tests/fixtures/env";
import {
	NO_ENV,
	runUntilExit,
	startServer,
	stopServers,
	urlOf,
} from "@/tests/fixtures/nextStart";

describe("next start", () => {
	afterEach(stopServers);

	test("the server exits with 1 and names each variable when none is set", async () => {
		const { code, output } = await runUntilExit(NO_ENV);

		expect(code).toBe(1);
		for (const name of Object.keys(SERVER_ENV)) expect(output).toContain(name);
	});

	test("the refusal prints no value of the variables that are set", async () => {
		const set = {
			DB_USER: "fake-db-user-7f3a",
			DB_PASSWORD: "fake-db-password-7f3a",
			DB_PORT: "fake-port-7f3a",
			BETTER_AUTH_SECRET: "fake-short-7f3a",
		};

		const { output } = await runUntilExit({ ...NO_ENV, ...set });

		for (const value of Object.values(set)) expect(output).not.toContain(value);
	});

	test("the server renders sign-in when the environment is complete", async () => {
		const url = await urlOf(startServer(SERVER_ENV));

		const response = await fetch(`${url}/sign-in`);

		expect(response.status).toBe(200);
	});
});
