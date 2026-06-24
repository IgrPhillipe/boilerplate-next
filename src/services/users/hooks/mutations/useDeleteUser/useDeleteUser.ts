"use client";

import { userKeys } from "@services/users/query-keys";
import { deleteUser } from "@services/users/requests";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useDeleteUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteUser(id),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	});
};
