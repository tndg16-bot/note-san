import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createXai } from "@ai-sdk/xai";
import type { LanguageModel } from "ai";

export function createLLM(
  provider: string,
  model: string,
  apiKey: string
): LanguageModel {
  switch (provider) {
    case "anthropic": {
      const anthropic = createAnthropic({ apiKey });
      return anthropic(model);
    }
    case "openai": {
      const openai = createOpenAI({ apiKey });
      return openai(model);
    }
    case "xai": {
      const xai = createXai({ apiKey });
      return xai(model);
    }
    default:
      throw new Error(`未対応のプロバイダー: ${provider}`);
  }
}
