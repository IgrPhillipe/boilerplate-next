"use client";

import { userKeys } from "@services/users/query-keys";
import { getUsers } from "@services/users/requests";
import type { ListUsersParams } from "@services/users/types";
import { useQuery } from "@tanstack/react-query";

export const useGetUsers = (params?: ListUsersParams) =>
	useQuery({
		queryKey: userKeys.list(params ?? {}),
		queryFn: () => getUsers(params),
	});
