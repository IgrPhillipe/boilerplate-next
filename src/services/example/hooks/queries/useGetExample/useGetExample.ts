"use client";

import { useQuery } from "@tanstack/react-query";

import { exampleKeys } from "@/services/example/query-keys";
import { getExample } from "@/services/example/requests";

export const useGetExample = (id: string) =>
	useQuery({
		queryKey: exampleKeys.detail(id),
		queryFn: () => getExample(id),
	});
