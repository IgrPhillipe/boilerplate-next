"use client";

import { exampleKeys } from "@services/example/query-keys";
import { getExample } from "@services/example/requests";
import { useQuery } from "@tanstack/react-query";

export const useGetExample = (id: string) =>
	useQuery({
		queryKey: exampleKeys.detail(id),
		queryFn: () => getExample(id),
	});
