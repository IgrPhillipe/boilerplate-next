import type { RequestHandler } from "msw";

/** The handlers of every external API the browser calls; each one adds its own. */
export const handlers: RequestHandler[] = [];
