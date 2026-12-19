"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userKeys } from "@/services/users/query-keys";
import { createUser } from "@/services/users/requests";
import type { CreateUserInput } from "@/services/users/types";

export const useCreateUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CreateUserInput) => createUser(data),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	});
};
