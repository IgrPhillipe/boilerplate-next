import { vi } from "vitest";

import { TIME_ZONE } from "@/tests/fixtures/clock";
import { SERVER_ENV } from "@/tests/fixtures/env";

// Server modules validate process.env on import and import `server-only`,
// which throws outside a React Server Component build.
vi.mock("server-only", () => ({}));
Object.assign(process.env, SERVER_ENV, { TZ: TIME_ZONE });
