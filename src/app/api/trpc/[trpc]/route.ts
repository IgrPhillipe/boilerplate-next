import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

import { createContext } from "@/server/trpc/context";
import { logTrpcError } from "@/server/trpc/logTrpcError";
import { appRouter } from "@/server/trpc/routers/app";

const handler = (req: Request) =>
	fetchRequestHandler({
		endpoint: "/api/trpc",
		req,
		router: appRouter,
		createContext,
		onError: logTrpcError,
	});

export { handler as GET, handler as POST };
