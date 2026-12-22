/**
 * GitHub as the app under test sees it: Node loads this file before the server
 * (`E2E_SERVER_ENV`), and the calls that finish an OAuth sign-in are answered
 * here instead of on the network. The code GitHub gives the browser is the login
 * of the user who signs in, so each journey picks its own made-up user.
 */
const answers: Record<string, (request: Request) => Promise<unknown>> = {
	"https://github.com/login/oauth/access_token": async (request) => {
		const form = new URLSearchParams(await request.text());
		return { access_token: form.get("code"), token_type: "bearer", scope: "" };
	},
	"https://api.github.com/user": (request) => {
		const login = loginOf(request);
		return Promise.resolve({ id: login, login, name: login, email: null });
	},
	"https://api.github.com/user/emails": (request) =>
		Promise.resolve([
			{
				email: `${loginOf(request)}@example.test`,
				primary: true,
				verified: true,
			},
		]),
};

const loginOf = (request: Request) =>
	(request.headers.get("authorization") ?? "").replace("Bearer ", "");

const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
	const url = input instanceof Request ? input.url : String(input);
	if (!Object.hasOwn(answers, url)) return realFetch(input, init);
	return Response.json(await answers[url](new Request(input, init)));
};
