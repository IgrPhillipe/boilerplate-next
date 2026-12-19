// The test standard (docs/testing.md) for Playwright journeys, shared by the
// boilerplates that have a browser. Don't edit it in one repository: see
// standards/README.md.

import playwright from "eslint-plugin-playwright";

import { commonTestRules, DISALLOWED_TITLE_WORDS } from "./eslint.tests.mjs";

/** Playwright journeys: `files` are the globs of the journey files. */
export const playwrightRules = (files) => [
	{
		files,
		...playwright.configs["flat/recommended"],
		rules: {
			...playwright.configs["flat/recommended"].rules,
			"playwright/valid-title": [
				"error",
				{ disallowedWords: DISALLOWED_TITLE_WORDS },
			],
			"playwright/prefer-lowercase-title": [
				"error",
				{ ignore: ["test.describe"] },
			],
			"playwright/no-focused-test": "error",
			// Any skip or fixme needs a disable comment, which gives its reason.
			"playwright/no-skipped-test": [
				"error",
				{ allowConditional: false, disallowFixme: true },
			],
			"playwright/no-wait-for-timeout": "error",
			"playwright/require-annotation-reason": "error",
			"playwright/expect-expect": "error",
			"playwright/no-conditional-in-test": "error",
		},
	},
	commonTestRules(files),
];
