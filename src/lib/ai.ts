import { createOpenAI } from "@ai-sdk/openai";
import { AppConfig } from "@/config";

export const openai = createOpenAI({
  apiKey: AppConfig.OPENAI_API_KEY,
});
