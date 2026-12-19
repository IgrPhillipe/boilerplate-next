import { beforeEach, vi } from "vitest";

import { NOW, TIME_ZONE } from "@/tests/fixtures/clock";
import { SERVER_ENV } from "@/tests/fixtures/env";

// Server modules validate process.env on import and import `server-only`,
// which throws outside a React Server Component build.
vi.mock("server-only", () => ({}));
Object.assign(process.env, SERVER_ENV, { TZ: TIME_ZONE });

// Fakes only Date: it starts at NOW and ticks with real time, so elapsed-time
// checks still pass; timers stay real. A test may move the clock or restore the
// real one; the next test starts at NOW again.
const fixClock = () => {
	vi.useFakeTimers({ toFake: ["Date"], now: NOW, shouldAdvanceTime: true });
};
fixClock();
beforeEach(fixClock);
