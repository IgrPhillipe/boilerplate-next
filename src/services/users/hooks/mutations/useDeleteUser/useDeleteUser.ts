"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userKeys } from "../../../query-keys";
import { deleteUser } from "../../../requests";

export const useDeleteUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteUser(id),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	});
};
