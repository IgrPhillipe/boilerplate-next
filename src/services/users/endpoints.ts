export const UsersEndpoints = {
	list: "users",
	detail: (id: string) => `users/${id}`,
	create: "users",
	update: (id: string) => `users/${id}`,
	delete: (id: string) => `users/${id}`,
} as const;
