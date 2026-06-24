"use client"

import { useQuery } from "@tanstack/react-query"
import { getUser } from "../../../requests"
import { userKeys } from "../../../query-keys"

export const useGetUser = (id: string) =>
	useQuery({
		queryKey: userKeys.detail(id),
		queryFn: () => getUser(id),
	})
