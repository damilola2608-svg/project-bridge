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
  return Boolean(process.env.GOOGLE_API_KEY);
}

const MODEL = process.env.AI_MODEL || "gemini-flash-latest";

export async function generate(opts: GenerateOptions): Promise<string> {
  if (!isAiConfigured()) {
    throw new AiNotConfiguredError();
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${process.env.GOOGLE_API_KEY}`;

  const contents = opts.messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const body = {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents,
    generationConfig: {
      maxOutputTokens: opts.maxTokens ?? 1024,
      temperature: opts.temperature ?? 0.6, thinkingConfig: { thinkingBudget: 0 },
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    console.error("Gemini API error:", response.status, errorText.slice(0, 500));
    throw new Error(`Gemini API error ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  if (!text) {
    console.error("Gemini empty response:", JSON.stringify(data).slice(0, 500));
  }
  return text.trim();
}

export class AiNotConfiguredError extends Error {
  constructor() {
    super("AI provider is not configured (missing GOOGLE_API_KEY).");
    this.name = "AiNotConfiguredError";
  }
}
