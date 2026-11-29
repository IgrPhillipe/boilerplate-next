import { flag } from "flags/next";
import "server-only";

/**
 * Example feature flag. Replace `decide` with your own rules or a flags
 * provider adapter. The SDK reads `FLAGS_SECRET` from the environment.
 */
export const exampleFlag = flag<boolean>({
	key: "example-flag",
	description: "Example feature flag",
	defaultValue: false,
	decide: () => false,
});
