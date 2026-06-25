import { Button } from "@components/ui/button";
import { signIn } from "@server/auth";

export default function SignInPage() {
	return (
		<main className="flex min-h-screen items-center justify-center">
			<div className="w-80 rounded-lg border p-6">
				<h1 className="mb-4 text-xl font-semibold">Sign In</h1>
				<form
					action={async () => {
						"use server";
						await signIn("github", { redirectTo: "/" });
					}}
				>
					<Button type="submit" className="w-full">
						Sign in with GitHub
					</Button>
				</form>
			</div>
		</main>
	);
}
