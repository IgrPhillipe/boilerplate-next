/** localStorage key where the test app leaves the API calls the mock must fail. */
export const MOCK_FAILURES_KEY = "mock-failures";

/** An API call for the mock to answer with an error. */
export type MockFailure = {
	method: "get" | "post" | "put" | "patch" | "delete";
	/** A path under NEXT_PUBLIC_API_URL, as the mock handlers write it: `items/:id`. */
	path: string;
	status: number;
	code: string;
};
