import { parseServerEnv } from "./server";

/**
 * Ends the process when the server environment is invalid, naming the variables
 * and printing no value. It must exit: Next.js only logs an error thrown from
 * `register()` and keeps the server up, answering 500.
 */
export const refuseStartWithInvalidEnv = () => {
	try {
		// Only a production build calls this, whatever NODE_ENV says at run time.
		parseServerEnv({ ...process.env, NODE_ENV: "production" });
	} catch (error) {
		// The message of `parseServerEnv`: variable names and rules, no values.
		console.error((error as Error).message);
		process.exit(1);
	}
};
