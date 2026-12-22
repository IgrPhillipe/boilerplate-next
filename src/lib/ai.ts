import { createOpenAI } from "@ai-sdk/openai";
import "server-only";

import { getServerConfig } from "@/config/server";

export const getOpenAI = () =>
	createOpenAI({ apiKey: getServerConfig().OPENAI_API_KEY });
