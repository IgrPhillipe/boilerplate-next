import type { ApiResponse, PaginatedData } from "@features/shared";
import { http } from "@lib/http";

import type {
	CreateUserInput,
	ListUsersParams,
	UpdateUserInput,
	User,
} from "./types";

export const getUsers = (params?: ListUsersParams) =>
	http
		.get("users", { searchParams: params as Record<string, string> })
		.json<ApiResponse<PaginatedData<User>>>();

export const getUser = (id: string) =>
	http.get(`users/${id}`).json<ApiResponse<User>>();

export const createUser = (data: CreateUserInput) =>
	http.post("users", { json: data }).json<ApiResponse<User>>();

export const updateUser = ({ id, data }: UpdateUserInput) =>
	http.patch(`users/${id}`, { json: data }).json<ApiResponse<User>>();

export const deleteUser = (id: string) =>
	http.delete(`users/${id}`).json<ApiResponse<void>>();
