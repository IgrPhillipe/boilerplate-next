import type { ApiResponse } from "@/features/shared";
import type { User, UserList } from "@/services/users/schemas";

export const makeUser = (overrides?: Partial<User>): ApiResponse<User> => ({
	data: {
		id: "user-1",
		name: "Alice",
		email: "alice@example.com",
		image: null,
		createdAt: "2024-01-01T00:00:00.000Z",
		...overrides,
	},
});

export const makeUserList = (): ApiResponse<UserList> => ({
	data: [
		{
			id: "user-1",
			name: "Alice",
			email: "alice@example.com",
			image: null,
			createdAt: "2024-01-01T00:00:00.000Z",
		},
		{
			id: "user-2",
			name: "Bob",
			email: "bob@example.com",
			image: null,
			createdAt: "2024-02-01T00:00:00.000Z",
		},
	],
	pagination: { total: 2, page: 1, pageSize: 20 },
});
