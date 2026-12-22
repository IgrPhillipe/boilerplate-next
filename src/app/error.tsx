"use client";

import { StatusScreen } from "@/components/StatusScreen";
import { Button } from "@/components/ui/button";

/**
 * What a page that throws shows. It never shows the error's message or stack,
 * which may hold personal data; the digest finds the error in the server's logs.
 */
export default function ErrorScreen({
	error,
	retry,
}: {
	error: Error & { digest?: string };
	retry: () => void;
}) {
	return (
		<StatusScreen
			title="Something went wrong"
			description="This page couldn't be shown. Try again, or go back to the home page."
			details={
				error.digest && (
					<p className="text-sm text-muted-foreground">
						Error code: {error.digest}
					</p>
				)
			}
		>
			<Button onClick={() => retry()}>Try again</Button>
		</StatusScreen>
	);
}
