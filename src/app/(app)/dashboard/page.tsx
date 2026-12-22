import { SignOutForm } from "@/components/SignOutForm";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/server/auth";
import { signOut } from "@/server/auth/actions";
import { getCaller } from "@/server/trpc/getCaller";

export default async function DashboardPage() {
	await requireSession();
	const caller = await getCaller();
	const user = await caller.user.me();

	return (
		<main className="flex min-h-screen items-center justify-center">
			<div className="w-80 rounded-lg border p-6">
				<h1 className="mb-2 text-xl font-semibold">Dashboard</h1>
				<p className="mb-4 text-sm text-muted-foreground">
					Signed in as {user.email}
				</p>
				<SignOutForm action={signOut}>
					<Button type="submit" variant="outline" className="w-full">
						Sign out
					</Button>
				</SignOutForm>
			</div>
		</main>
	);
}
