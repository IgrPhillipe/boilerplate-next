// The production server of the last `pnpm build`, started with `next start`.
import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";

import { SERVER_ENV } from "@/tests/fixtures/env";

const NEXT_CLI = createRequire(import.meta.url).resolve("next/dist/bin/next");

/** Blank, not absent: `next start` fills absent variables from `.env`. */
export const NO_ENV = Object.fromEntries(
	Object.keys(SERVER_ENV).map((name) => [name, ""]),
);

const servers: ChildProcess[] = [];

/** Starts the server of the last `pnpm build` on a free port and collects what it prints. */
export const startServer = (env: Record<string, string>) => {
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
export const runUntilExit = async (env: Record<string, string>) => {
	const { server, output } = startServer(env);
	const [code] = (await once(server, "close")) as [number | null];

	return { code, output: output() };
};

/** Waits for the server to print its local URL. */
export const urlOf = ({ server, output }: ReturnType<typeof startServer>) =>
	new Promise<string>((resolve, reject) => {
		server.stdout?.on("data", () => {
			const url = /http:\/\/localhost:\d+/.exec(output());
			if (url) resolve(url[0]);
		});
		server.on("close", () => reject(new Error(output())));
	});

/** Ends every server started so far: call it after each test. */
export const stopServers = () => {
	for (const server of servers.splice(0)) server.kill();
};
