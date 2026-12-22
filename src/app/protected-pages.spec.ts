import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { unstable_doesMiddlewareMatch as doesProxyMatch } from "next/experimental/testing/server";
import { describe, expect, test } from "vitest";

import { config } from "@/proxy";

const APP_DIR = import.meta.dirname;

/** The URL path of an App Router file: route groups like `(app)` add no segment. */
const routeOf = (file: string) =>
	`/${relative(APP_DIR, file)
		.split(sep)
		.slice(0, -1)
		.filter((segment) => !segment.startsWith("("))
		.join("/")}`;

const pages = readdirSync(APP_DIR, { recursive: true, encoding: "utf8" })
	.filter((file) => /(^|[\\/])page\.tsx$/.test(file))
	.map((file) => join(APP_DIR, file));

const protectedPages = pages.filter((file) =>
	doesProxyMatch({ config, url: routeOf(file) }),
);

describe("protected pages", () => {
	// A layout's redirect doesn't stop its pages from rendering and running, so
	// each page checks the session itself.
	test("every page under a protected route calls requireSession", () => {
		const unchecked = protectedPages.filter(
			(file) => !readFileSync(file, "utf8").includes("await requireSession()"),
		);

		expect(protectedPages).not.toEqual([]);
		expect(unchecked.map((file) => relative(APP_DIR, file))).toEqual([]);
	});
});
