import { beforeAll } from "vitest";

import { clearDb } from "@/tests/fixtures/db";

// Each file starts on empty tables; files in this project run one at a time.
beforeAll(clearDb);
