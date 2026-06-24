"use client";

import { userKeys } from "@services/users/query-keys";
import { getUser } from "@services/users/requests";
import { useQuery } from "@tanstack/react-query";

export const useGetUser = (id: string) =>
	useQuery({
		queryKey: userKeys.detail(id),
		queryFn: () => getUser(id),
	});
