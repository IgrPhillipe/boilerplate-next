import type { User } from "./schemas";

export type { User };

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
