"use client"

import { useQuery } from "@tanstack/react-query"
import { getUsers } from "../../../requests"
import { userKeys } from "../../../query-keys"
import type { ListUsersParams } from "../../../types"

export const useGetUsers = (params?: ListUsersParams) =>
	useQuery({
		queryKey: userKeys.list(params ?? {}),
		queryFn: () => getUsers(params),
	})
