/**
 * Loads the page again when the browser shows it as it was frozen on leaving
 * (the back/forward cache). What it holds may be of a user who has signed out
 * since, in this document or in a later one of the tab. Returns the cleanup.
 */
export const reloadWhenThawed = () => {
	const handlePageShow = ({ persisted }: PageTransitionEvent) => {
		if (persisted) window.location.reload();
	};
	window.addEventListener("pageshow", handlePageShow);
	return () => window.removeEventListener("pageshow", handlePageShow);
};
