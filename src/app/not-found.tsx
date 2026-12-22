import type { Metadata } from "next";

import { StatusScreen } from "@/components/StatusScreen";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
	return (
		<StatusScreen
			title="Page not found"
			description="There is nothing at this address."
		/>
	);
}
