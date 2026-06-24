"use client";

import { userKeys } from "@services/users/query-keys";
import { createUser } from "@services/users/requests";
import type { CreateUserInput } from "@services/users/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useCreateUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CreateUserInput) => createUser(data),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	});
};
