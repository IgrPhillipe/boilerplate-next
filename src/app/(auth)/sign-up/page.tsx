import { connection } from "next/server";

import { Button } from "@/components/ui/button";
import { isGitHubSignInOffered } from "@/server/auth";
import { signInWithGitHub } from "@/server/auth/actions";

export default async function SignUpPage() {
	// Renders per request, so the GitHub keys are read at runtime, not at build.
	await connection();

	return (
		<main className="flex min-h-screen items-center justify-center">
			<div className="w-80 rounded-lg border p-6">
				<h1 className="mb-4 text-xl font-semibold">Create Account</h1>
				{isGitHubSignInOffered() ? (
					<form action={signInWithGitHub}>
						<Button type="submit" className="w-full">
							Continue with GitHub
						</Button>
					</form>
				) : (
					<p className="text-sm text-muted-foreground">
						Sign-in is not set up yet: add a GitHub OAuth app to the
						environment.
					</p>
				)}
			</div>
		</main>
	);
}
