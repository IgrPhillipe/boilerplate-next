"use client";

import { useQuery } from "@tanstack/react-query";

import { exampleKeys } from "@/services/example/query-keys";
import { getExampleList } from "@/services/example/requests";

export const useGetExampleList = () =>
	useQuery({
		queryKey: exampleKeys.lists(),
		queryFn: getExampleList,
	});
