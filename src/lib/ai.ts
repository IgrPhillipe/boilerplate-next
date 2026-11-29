import { createOpenAI } from "@ai-sdk/openai";
import "server-only";

import { ServerConfig } from "@/config";

export const openai = createOpenAI({
	apiKey: ServerConfig.OPENAI_API_KEY,
});
