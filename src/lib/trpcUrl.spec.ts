import { afterEach, describe, expect, test, vi } from "vitest";

import { trpcUrl } from "@/lib/trpcUrl";

describe("trpcUrl", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	test("the URL is relative in the browser", () => {
		vi.stubGlobal("window", {});

		const url = trpcUrl();

		expect(url).toBe("/api/trpc");
	});

	test("the URL is absolute on the server", () => {
		vi.stubEnv("BETTER_AUTH_URL", "https://app.example.test");

		const url = trpcUrl();

		expect(url).toBe("https://app.example.test/api/trpc");
	});

	test("the server calls its own port when there is no public URL", () => {
		vi.stubEnv("BETTER_AUTH_URL", "");
		vi.stubEnv("PORT", "4000");

		const url = trpcUrl();

		expect(url).toBe("http://localhost:4000/api/trpc");
	});

	test("the server calls port 3000 when neither the URL nor the port is set", () => {
		vi.stubEnv("BETTER_AUTH_URL", "");
		vi.stubEnv("PORT", "");

		const url = trpcUrl();

		expect(url).toBe("http://localhost:3000/api/trpc");
	});
});
