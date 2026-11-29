import type { Metadata } from "next";

import { Providers } from "@/providers";
import "@/styles/index.css";

export const metadata: Metadata = {
	title: "Boilerplate",
	description: "Next.js 16 fullstack boilerplate",
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
