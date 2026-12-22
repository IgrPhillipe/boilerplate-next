import { createTRPCRouter } from "@/server/trpc";

import { userRouter } from "./userRouter";

export const appRouter = createTRPCRouter({
	// add feature routers here
	user: userRouter,
});

export type AppRouter = typeof appRouter;
