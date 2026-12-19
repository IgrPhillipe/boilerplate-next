import { createTRPCRouter } from "@/server/trpc";

export const appRouter = createTRPCRouter({
	// add feature routers here
});

export type AppRouter = typeof appRouter;
