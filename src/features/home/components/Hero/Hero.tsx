import { Button } from "@components/ui/button";

export function Hero() {
	return (
		<main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
			<h1 className="text-4xl font-bold tracking-tight">boilerplate-next</h1>
			<p className="text-muted-foreground max-w-md text-center">
				Next.js 15 + tRPC + Prisma + next-auth. Feature-based architecture.
			</p>
			<Button>Get Started</Button>
		</main>
	);
}
