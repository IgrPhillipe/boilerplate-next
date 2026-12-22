import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { reloadWhenThawed } from "@/lib/reloadWhenThawed";

const buildTab = () =>
	Object.assign(new EventTarget(), { location: { reload: vi.fn() } });

const showPage = (tab: EventTarget, persisted: boolean) =>
	tab.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));

let tab: ReturnType<typeof buildTab>;

beforeEach(() => {
	tab = buildTab();
	vi.stubGlobal("window", tab);
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("reloadWhenThawed", () => {
	test.each([
		{ persisted: true, loads: 1 },
		{ persisted: false, loads: 0 },
	])(
		"the page is loaded again $loads times when it is shown with persisted $persisted",
		({ persisted, loads }) => {
			reloadWhenThawed();

			showPage(tab, persisted);

			expect(tab.location.reload).toHaveBeenCalledTimes(loads);
		},
	);

	test("nothing is loaded again after the cleanup", () => {
		const stop = reloadWhenThawed();

		stop();
		showPage(tab, true);

		expect(tab.location.reload).not.toHaveBeenCalled();
	});
});
