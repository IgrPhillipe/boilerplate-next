import { exampleHandlers } from "@services/example/mocks/handlers";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { setupServer } from "msw/node";
import {
	afterAll,
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";

const server = setupServer(...exampleHandlers);

// What the browser bundle sees: no server variables and no NEXT_PUBLIC_API_URL.
const BROWSER_HIDDEN = [
	"NEXT_PUBLIC_API_URL",
	"DB_HOST",
	"DB_PORT",
	"DB_USER",
	"DB_PASSWORD",
	"DB_NAME",
	"AUTH_SECRET",
];

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
beforeEach(() => {
	for (const name of BROWSER_HIDDEN) vi.stubEnv(name, undefined);
	vi.resetModules();
});
afterEach(() => {
	server.resetHandlers();
	vi.unstubAllEnvs();
});
afterAll(() => server.close());

describe("client components using the ky services", () => {
	it("load the client config and fetch through the default /api URL", async () => {
		const { AppConfig } = await import("@/config");
		const { useGetExampleList } = await import("@services/example");

		const ExampleList = () => {
			const { data, error } = useGetExampleList();
			if (error) return <p role="alert">{error.message}</p>;
			return (
				<ul>
					{data?.data.map((example) => (
						<li key={example.id}>{example.name}</li>
					))}
				</ul>
			);
		};

		render(
			<QueryClientProvider client={new QueryClient()}>
				<ExampleList />
			</QueryClientProvider>,
		);

		expect(AppConfig.API_URL).toBe("/api");
		expect(await screen.findByText("Example One")).toBeTruthy();
		expect(screen.getByText("Example Two")).toBeTruthy();
	});
});
