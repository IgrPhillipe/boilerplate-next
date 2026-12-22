import { createTRPCRouter, protectedProcedure } from "@/server/trpc";

export const userRouter = createTRPCRouter({
	/**
	 * The signed-in user's own profile. It takes no input, so nobody can ask for
	 * another user, and it lists each field, so a column added to `User` stays
	 * private until it is named here.
	 */
	me: protectedProcedure.query(({ ctx }) => {
		const { id, name, email, image } = ctx.session.user;
		return { id, name, email, image };
	}),
});
