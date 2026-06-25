"use client";

import { exampleKeys } from "@services/example/query-keys";
import { getExampleList } from "@services/example/requests";
import { useQuery } from "@tanstack/react-query";

export const useGetExampleList = () =>
	useQuery({
		queryKey: exampleKeys.lists(),
		queryFn: getExampleList,
	});
