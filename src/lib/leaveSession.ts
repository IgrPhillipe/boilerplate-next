import type { QueryClient } from "@tanstack/react-query";

/**
 * Signs out from the browser and leaves nothing of the user in the tab. The
 * session ends first, so nothing asks for their data again; then the query cache
 * is emptied, and a query still in flight has nowhere to write its answer. The
 * full page load to sign-in drops the rest: Next.js's router cache, the stores and
 * any late mutation. When the session doesn't end, the user stays where they are.
 */
export const leaveSession = async (queryClient: QueryClient) => {
	const response = await fetch("/api/auth/sign-out", { method: "POST" });
	if (!response.ok) {
		throw new Error(`Signing out was answered ${response.status}`);
	}

	queryClient.clear();

	// Going back may show this page as the browser froze it, so it loads again.
	window.addEventListener("pageshow", ({ persisted }) => {
		if (persisted) window.location.reload();
	});
	window.location.replace("/sign-in");
};
