"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { deleteUser } from "../../../requests"
import { userKeys } from "../../../query-keys"

export const useDeleteUser = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (id: string) => deleteUser(id),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	})
}
