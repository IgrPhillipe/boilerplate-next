export interface User {
	id: string;
	name: string | null;
	email: string;
	image: string | null;
	createdAt: string;
}

export interface CreateUserInput {
	name: string;
	email: string;
}

export interface UpdateUserInput {
	id: string;
	data: Partial<Pick<User, "name" | "image">>;
}

export interface ListUsersParams {
	page?: number;
	pageSize?: number;
	search?: string;
}
