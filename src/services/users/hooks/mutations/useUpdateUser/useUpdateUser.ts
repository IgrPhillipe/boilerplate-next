"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userKeys } from "../../../query-keys";
import { updateUser } from "../../../requests";
import type { UpdateUserInput } from "../../../types";

export const useUpdateUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: UpdateUserInput) => updateUser(input),
		onSuccess: (_data, { id }) =>
			queryClient.invalidateQueries({ queryKey: userKeys.detail(id) }),
	});
};
