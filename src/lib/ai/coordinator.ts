import { generate, type ChatTurn } from "@/lib/ai/provider";
import {
  MENTOR_SYSTEM,
  DISCOVERY_SYSTEM,
  buildUserContext,
} from "@/lib/ai/prompts";
import type { CareerRecommendation, Profile, UserMemory } from "@/lib/types";

/**
 * The coordinator is the single entry point for all AI work in v1.0 (feature #18).
 * It assembles user context/memory and routes to the right behaviour. A typed
 * `AgentTool` seam is defined below so specialised agents can be promoted out of
 * the coordinator in v1.1 without changing callers.
 */

export interface AgentTool<TInput, TOutput> {
  name: string;
  run(input: TInput, ctx: AgentContext): Promise<TOutput>;
}

export interface AgentContext {
  profile: Profile | null;
  memory: UserMemory | null;
}

/** Mentor conversation (feature #2). */
export async function runMentor(
  history: ChatTurn[],
  ctx: AgentContext,
): Promise<string> {
  const system = MENTOR_SYSTEM(buildUserContext(ctx.profile, ctx.memory));
  return generate({ system, messages: history, maxTokens: 900 });
}

/** Career discovery (feature #3). Returns parsed, validated recommendations. */
export async function runDiscovery(
  answers: Record<string, string>,
): Promise<CareerRecommendation[]> {
  const userMessage = [
    "Here are the person's quiz answers:",
    ...Object.entries(answers).map(([q, a]) => `- ${q}: ${a}`),
  ].join("\n");

  const raw = await generate({
    system: DISCOVERY_SYSTEM,
    messages: [{ role: "user", content: userMessage }],
    maxTokens: 1200,
    temperature: 0.5,
  });

  return parseRecommendations(raw);
}

/** Produce a short memory digest after a meaningful interaction (feature #19). */
export async function summariseForMemory(
  conversationText: string,
  existingDigest: string | null,
): Promise<string> {
  const system = `
You maintain a compact memory digest about a career-platform user. Given prior notes and a new
interaction, return a short updated digest (max 6 short bullet-style lines, plain text, no markdown).
Keep durable facts (goals, direction, strengths, blockers); drop small talk.`.trim();

  const content = [
    existingDigest ? `Prior notes:\n${existingDigest}` : "No prior notes.",
    `New interaction:\n${conversationText}`,
  ].join("\n\n");

  return generate({
    system,
    messages: [{ role: "user", content }],
    maxTokens: 300,
    temperature: 0.3,
  });
}

function parseRecommendations(raw: string): CareerRecommendation[] {
  // Be defensive: strip any accidental code fences, then parse.
  const cleaned = raw
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  let data: unknown;
  try {
    data = JSON.parse(cleaned);
  } catch {
    // Try to locate the first JSON object in the string.
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("AI did not return parseable recommendations.");
    data = JSON.parse(match[0]);
  }

  const recs = (data as { recommendations?: unknown }).recommendations;
  if (!Array.isArray(recs)) {
    throw new Error("AI response missing recommendations array.");
  }

  return recs.slice(0, 4).map((r) => {
    const rec = r as Record<string, unknown>;
    return {
      title: String(rec.title ?? "Career path"),
      why: String(rec.why ?? ""),
      starter_steps: Array.isArray(rec.starter_steps)
        ? rec.starter_steps.map((s) => String(s)).slice(0, 5)
        : [],
      match: clampMatch(rec.match),
    };
  });
}

function clampMatch(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 60;
  return Math.max(0, Math.min(100, Math.round(n)));
}
