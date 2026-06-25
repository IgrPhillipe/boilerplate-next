import { z } from "zod";

export const userSchema = z.object({
	id: z.string(),
	name: z.string().nullable(),
	email: z.string().email(),
	image: z.string().nullable(),
	createdAt: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const userListSchema = z.array(userSchema);
export type UserList = z.infer<typeof userListSchema>;
