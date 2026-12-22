import { connection } from "next/server";

import { Button } from "@/components/ui/button";
import { isGitHubSignInOffered } from "@/server/auth";
import { signInWithGitHub } from "@/server/auth/actions";
import { safeCallbackUrl } from "@/server/auth/callbackUrl";

export default async function SignInPage({
	searchParams,
}: PageProps<"/sign-in">) {
	// Renders per request, so the GitHub keys are read at runtime, not at build.
	await connection();
	const { callbackUrl } = await searchParams;

	return (
		<main className="flex min-h-screen items-center justify-center">
			<div className="w-80 rounded-lg border p-6">
				<h1 className="mb-4 text-xl font-semibold">Sign In</h1>
				{isGitHubSignInOffered() ? (
					<form action={signInWithGitHub}>
						<input
							type="hidden"
							name="callbackUrl"
							value={safeCallbackUrl(callbackUrl)}
						/>
						<Button type="submit" className="w-full">
							Sign in with GitHub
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
