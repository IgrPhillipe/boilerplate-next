import { QueryObserver } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { getQueryClient } from "@/lib/getQueryClient";
import { leaveSession } from "@/lib/leaveSession";

const KEY = ["user", "me"];
const ANA = { email: "ana@example.test" };

/** The tab: where it is, and the page event the browser fires on going back. */
const buildTab = () => {
	const tab = Object.assign(new EventTarget(), {
		location: { path: "/dashboard", replace: vi.fn(), reload: vi.fn() },
	});
	tab.location.replace.mockImplementation((path: string) => {
		tab.location.path = path;
	});
	return tab;
};

/** A query whose answer arrives when the test says so. */
const buildSlowQuery = () => {
	const answer = Promise.withResolvers<typeof ANA>();
	return { queryKey: KEY, queryFn: () => answer.promise, answer };
};

const answerSignOut = (status: number) =>
	vi.stubGlobal(
		"fetch",
		vi.fn(() => Promise.resolve(new Response("{}", { status }))),
	);

let tab: ReturnType<typeof buildTab>;

beforeEach(() => {
	tab = buildTab();
	vi.stubGlobal("window", tab);
	answerSignOut(200);
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("leaveSession", () => {
	test("the next user finds nothing of the previous one when they sign out", async () => {
		const queryClient = getQueryClient();
		queryClient.setQueryData(KEY, ANA);

		await leaveSession(queryClient);

		expect(queryClient.getQueryCache().getAll()).toEqual([]);
		expect(tab.location.path).toBe("/sign-in");
	});

	test("the answer of a query in flight is dropped when it arrives after signing out", async () => {
		const queryClient = getQueryClient();
		const { answer, ...query } = buildSlowQuery();
		const fetching = queryClient.fetchQuery(query).catch(() => undefined);

		await leaveSession(queryClient);
		answer.resolve(ANA);
		await fetching;

		expect(queryClient.getQueryData(KEY)).toBeUndefined();
	});

	test("a screen still open is not given the answer when it arrives after signing out", async () => {
		const queryClient = getQueryClient();
		const { answer, ...query } = buildSlowQuery();
		const screen = new QueryObserver(queryClient, query);
		const close = screen.subscribe(() => undefined);

		await leaveSession(queryClient);
		answer.resolve(ANA);
		await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
		close();

		expect(screen.getCurrentResult().data).toBeUndefined();
		expect(queryClient.getQueryCache().getAll()).toEqual([]);
	});

	test("an answer that arrives while the session is ending is cleared too", async () => {
		const queryClient = getQueryClient();
		const signOut = Promise.withResolvers<Response>();
		vi.stubGlobal("fetch", () => signOut.promise);

		const leaving = leaveSession(queryClient);
		queryClient.setQueryData(KEY, ANA);
		signOut.resolve(new Response("{}"));
		await leaving;

		expect(queryClient.getQueryData(KEY)).toBeUndefined();
	});

	test.each([
		{ persisted: true, loads: 1 },
		{ persisted: false, loads: 0 },
	])(
		"the page is loaded again $loads times when it is shown with persisted $persisted",
		async ({ persisted, loads }) => {
			await leaveSession(getQueryClient());

			tab.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));

			expect(tab.location.reload).toHaveBeenCalledTimes(loads);
		},
	);

	test("the user stays on the page with their data when the session does not end", async () => {
		const queryClient = getQueryClient();
		queryClient.setQueryData(KEY, ANA);
		answerSignOut(503);

		const leaving = leaveSession(queryClient);

		await expect(leaving).rejects.toThrow("503");
		expect(queryClient.getQueryData(KEY)).toEqual(ANA);
		expect(tab.location.path).toBe("/dashboard");
	});
});
