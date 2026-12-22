import { describe, expect, test } from "vitest";

import { createContext } from "@/server/trpc/context";

describe("createContext", () => {
	test("the app's context has no session when the request has no cookie", async () => {
		const req = new Request("http://app.test/api/trpc");

		const context = await createContext({ req });

		expect(context.session).toBeNull();
	});
});
