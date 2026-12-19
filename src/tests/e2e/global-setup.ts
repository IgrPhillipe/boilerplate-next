import { createTestDatabase } from "@/tests/database";
import { E2E_DB_NAME } from "@/tests/fixtures/e2e";

/**
 * Creates and migrates the journeys' database before the first test, and drops
 * it at the end. The app under test connects on its first query, so it may
 * start before this runs.
 */
const globalSetup = () => createTestDatabase(E2E_DB_NAME);

export default globalSetup;
