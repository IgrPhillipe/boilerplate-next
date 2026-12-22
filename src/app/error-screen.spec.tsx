import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import ErrorScreen from "./error";

const render = (error: Error & { digest?: string }) =>
	renderToStaticMarkup(
		createElement(ErrorScreen, { error, retry: () => undefined }),
	);

describe("error screen", () => {
	test("the digest is shown and the message and stack are not", () => {
		const error = Object.assign(new Error("token-7f3a of ana@example.test"), {
			digest: "digest-91c2",
		});

		const markup = render(error);

		expect(markup).toContain("digest-91c2");
		expect(markup).not.toContain("token-7f3a");
		expect(markup).not.toContain("error-screen.spec");
	});

	test("an error without a digest shows no error code", () => {
		const markup = render(new Error("token-7f3a"));

		expect(markup).not.toContain("Error code");
	});
});
