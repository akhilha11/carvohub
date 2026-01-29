import { z } from "zod";
import type { LlmMessage } from "@car-consultant/shared";

export type GenerateOptions = {
  temperature?: number;
  maxTokens?: number;
  stop?: string[];
};

export type LlmAdapter = {
  generate: (messages: LlmMessage[], options?: GenerateOptions) => Promise<string>;
};

const baseConfigSchema = z.object({
  baseUrl: z.string().url(),
  model: z.string().min(1),
});

export type LlmAdapterConfig = z.infer<typeof baseConfigSchema> & {
  apiKey?: string;
};

export const createOllamaAdapter = (config: LlmAdapterConfig): LlmAdapter => {
  baseConfigSchema.parse(config);
  return {
    async generate(messages, options) {
      const response = await fetch(`${config.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: config.model,
          messages,
          options: {
            temperature: options?.temperature,
            num_predict: options?.maxTokens,
            stop: options?.stop,
          },
        }),
      });
      if (!response.ok) {
        throw new Error(`Ollama adapter error: ${response.status}`);
      }
      const data = (await response.json()) as { message?: { content?: string } };
      return data.message?.content ?? "";
    },
  };
};

export const createOpenAiCompatibleAdapter = (config: LlmAdapterConfig): LlmAdapter => {
  baseConfigSchema.parse(config);
  return {
    async generate(messages, options) {
      const response = await fetch(`${config.baseUrl}/v1/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: config.model,
          messages,
          temperature: options?.temperature,
          max_tokens: options?.maxTokens,
          stop: options?.stop,
        }),
      });
      if (!response.ok) {
        throw new Error(`OpenAI-compatible adapter error: ${response.status}`);
      }
      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return data.choices?.[0]?.message?.content ?? "";
    },
  };
};

export const createLlmAdapterFromEnv = (): LlmAdapter => {
  const provider = process.env.LLM_PROVIDER ?? "ollama";
  const baseUrl = process.env.LLM_BASE_URL ?? "http://localhost:11434";
  const model = process.env.LLM_MODEL ?? "";
  if (!model) {
    throw new Error("LLM_MODEL must be set.");
  }
  const apiKey = process.env.LLM_API_KEY;

  if (provider === "ollama") {
    return createOllamaAdapter({ baseUrl, model });
  }
  return createOpenAiCompatibleAdapter({ baseUrl, model, apiKey });
};
