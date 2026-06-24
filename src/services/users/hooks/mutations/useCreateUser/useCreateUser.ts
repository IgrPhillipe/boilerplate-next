"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userKeys } from "../../../query-keys";
import { createUser } from "../../../requests";
import type { CreateUserInput } from "../../../types";

export const useCreateUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CreateUserInput) => createUser(data),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
	});
};
