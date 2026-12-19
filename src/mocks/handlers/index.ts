import { exampleHandlers } from "@/services/example/mocks/handlers";
import { userHandlers } from "@/services/users/mocks/handlers";

export const handlers = [...exampleHandlers, ...userHandlers];
