/**
 * `error` and every error it wraps through `cause`, outermost first. A cycle
 * ends the walk.
 */
export const causeChain = (error: unknown) => {
	const chain = new Set<Error>();
	let link = error;
	while (
		typeof link === "object" &&
		link !== null &&
		!chain.has(link as Error)
	) {
		chain.add(link as Error);
		link = (link as Error).cause;
	}
	return [...chain];
};
