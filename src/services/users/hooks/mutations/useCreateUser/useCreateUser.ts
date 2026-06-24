"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createUser } from "../../../requests"
import { userKeys } from "../../../query-keys"
import type { CreateUserInput } from "../../../types"

export const useCreateUser = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (data: CreateUserInput) => createUser(data),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	})
}
