"use client";

import { useQuery } from "@tanstack/react-query";

import { userKeys } from "@/services/users/query-keys";
import { getUser } from "@/services/users/requests";

export const useGetUser = (id: string) =>
	useQuery({
		queryKey: userKeys.detail(id),
		queryFn: () => getUser(id),
	});
