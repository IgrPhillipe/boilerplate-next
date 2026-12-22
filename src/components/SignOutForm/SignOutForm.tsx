"use client";

import { useQueryClient } from "@tanstack/react-query";
import { type SubmitEvent, useTransition } from "react";

import { leaveSession } from "@/lib/leaveSession";

type SignOutFormProps = {
	/** The server action that signs out while the page has no JavaScript running yet. */
	action: () => Promise<void>;
	children: React.ReactNode;
};

/** A form whose submit button signs out and clears what the tab holds of the user. */
export const SignOutForm = ({ action, children }: SignOutFormProps) => {
	const queryClient = useQueryClient();
	const [, startTransition] = useTransition();

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		// In a transition, a failure reaches the nearest error boundary.
		startTransition(() => leaveSession(queryClient));
	};

	return (
		<form action={action} onSubmit={handleSubmit}>
			{children}
		</form>
	);
};
