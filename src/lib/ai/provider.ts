import Anthropic from "@anthropic-ai/sdk";

/**
 * Thin AI provider abstraction. The rest of the app talks to `generate()` and
 * never imports a vendor SDK directly, so the provider can be swapped (OpenAI,
 * a self-hosted model, etc.) by editing only this file.
 *
 * SERVER ONLY — relies on ANTHROPIC_API_KEY which must never reach the browser.
 */

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface GenerateOptions {
  system: string;
  messages: ChatTurn[];
  maxTokens?: number;
  temperature?: number;
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const MODEL = process.env.AI_MODEL || "claude-3-5-haiku-20241022";

export async function generate(opts: GenerateOptions): Promise<string> {
  if (!isAiConfigured()) {
    // Honest degradation: never pretend the AI answered.
    throw new AiNotConfiguredError();
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 1024,
    temperature: opts.temperature ?? 0.6,
    system: opts.system,
    messages: opts.messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  const text = response.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("\n")
    .trim();

  return text;
}

export class AiNotConfiguredError extends Error {
  constructor() {
    super("AI provider is not configured (missing ANTHROPIC_API_KEY).");
    this.name = "AiNotConfiguredError";
  }
}
