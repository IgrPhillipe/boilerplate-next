import { requireSession } from "@/server/auth";

/**
 * Sends visitors whose session doesn't verify to sign-in. It isn't enough on its
 * own: a page renders and runs alongside its layout, so every page, server
 * action and data access under /dashboard calls `requireSession()` too
 * (`src/app/protected-pages.spec.ts` checks the pages).
 */
export default async function DashboardLayout({
	children,
}: LayoutProps<"/dashboard">) {
	await requireSession();

	return children;
}
