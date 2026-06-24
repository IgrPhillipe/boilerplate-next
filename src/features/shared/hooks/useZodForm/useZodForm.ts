"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { UseFormProps } from "react-hook-form"
import type { ZodType } from "zod"
import type { z } from "zod"

export function useZodForm<TSchema extends ZodType>(
	schema: TSchema,
	options?: Omit<UseFormProps<z.infer<TSchema>>, "resolver">,
) {
	return useForm<z.infer<TSchema>>({
		...options,
		resolver: zodResolver(schema),
	})
}
