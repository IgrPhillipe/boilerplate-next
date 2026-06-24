"use client";

import { useQuery } from "@tanstack/react-query";

import { userKeys } from "../../../query-keys";
import { getUser } from "../../../requests";

export const useGetUser = (id: string) =>
	useQuery({
		queryKey: userKeys.detail(id),
		queryFn: () => getUser(id),
	});
