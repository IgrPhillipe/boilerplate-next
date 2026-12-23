import { setupWorker } from "msw/browser";

import { handlers } from "./handlers";

/** Settles once the worker answers. It starts here, so it starts only once. */
export const workerReady = setupWorker(...handlers).start();
