// The production server of the last `pnpm build`, started with `next start`.
import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";

import { afterEach, describe, expect, test } from "vitest";

import { SERVER_ENV } from "@/tests/fixtures/env";

const NEXT_CLI = createRequire(import.meta.url).resolve("next/dist/bin/next");

/** Blank, not absent: `next start` fills absent variables from `.env`. */
const NO_ENV = Object.fromEntries(
	Object.keys(SERVER_ENV).map((name) => [name, ""]),
);

const servers: ChildProcess[] = [];

/** Starts the server on a free port and collects what it prints. */
const startServer = (env: Record<string, string>) => {
	const server = spawn(process.execPath, [NEXT_CLI, "start", "-p", "0"], {
		env: { ...process.env, NODE_ENV: "production", ...env },
	});
	servers.push(server);
	const printed: string[] = [];
	server.stdout.on("data", (chunk) => printed.push(String(chunk)));
	server.stderr.on("data", (chunk) => printed.push(String(chunk)));

	return { server, output: () => printed.join("") };
};

/** Waits for the server to end by itself, with no request made to it. */
const runUntilExit = async (env: Record<string, string>) => {
	const { server, output } = startServer(env);
	const [code] = (await once(server, "close")) as [number | null];

	return { code, output: output() };
};

/** Waits for the server to print its local URL. */
const urlOf = ({ server, output }: ReturnType<typeof startServer>) =>
	new Promise<string>((resolve, reject) => {
		server.stdout?.on("data", () => {
			const url = /http:\/\/localhost:\d+/.exec(output());
			if (url) resolve(url[0]);
		});
		server.on("close", () => reject(new Error(output())));
	});

describe("next start", () => {
	afterEach(() => {
		for (const server of servers.splice(0)) server.kill();
	});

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
