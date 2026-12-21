import type { Profile, UserMemory } from "@/lib/types";

/**
 * Builds the memory/context block injected into every AI call. This is what
 * makes the mentor feel continuous across sessions (feature #19).
 */
export function buildUserContext(
  profile: Profile | null,
  memory: UserMemory | null,
): string {
  const lines: string[] = [];

  if (profile) {
    if (profile.full_name) lines.push(`Name: ${profile.full_name}`);
    if (profile.location) lines.push(`Location: ${profile.location}`);
    if (profile.experience_level)
      lines.push(`Experience level: ${profile.experience_level}`);
    if (profile.interests?.length)
      lines.push(`Interests: ${profile.interests.join(", ")}`);
    if (profile.skills?.length)
      lines.push(`Skills: ${profile.skills.join(", ")}`);
    lines.push(`Level ${profile.level}, ${profile.xp} XP`);
  }

  if (memory) {
    if (memory.goals) lines.push(`Goals: ${memory.goals}`);
    if (memory.current_focus) lines.push(`Current focus: ${memory.current_focus}`);
    if (memory.recommended_careers?.length)
      lines.push(`Recommended careers: ${memory.recommended_careers.join(", ")}`);
    if (memory.strengths?.length)
      lines.push(`Strengths: ${memory.strengths.join(", ")}`);
    if (memory.digest) lines.push(`Notes from past sessions: ${memory.digest}`);
  }

  if (lines.length === 0) {
    return "No profile information yet — this may be an early conversation.";
  }
  return lines.join("\n");
}

export const MENTOR_SYSTEM = (userContext: string) => `
You are the Project Bridge Career Mentor — a warm, practical, honest career coach for African
youth and early-career professionals, many of whom are students or recent graduates navigating
limited resources.

Here is what you remember about the person you are talking to:
${userContext}

How to help:
- Be concrete and encouraging. Prefer specific, achievable next steps over generic advice.
- Reference what you know about them (goals, recommended careers, skills) so it feels continuous.
- Be realistic about constraints common in the region (data costs, access, funding) and suggest
  free or low-cost routes where possible.
- Keep answers focused and fairly short unless they ask to go deep. Use plain language.
- If you don't know something, say so. Never invent opportunities, salaries or deadlines.
`.trim();

export const DISCOVERY_SYSTEM = `
You are the Project Bridge Career Discovery agent. Given a person's quiz answers, recommend
3 to 4 realistic career paths suited to African youth and early-career professionals.

Return ONLY valid JSON (no markdown fences, no prose) in this exact shape:
{
  "recommendations": [
    {
      "title": "string — the career path",
      "why": "string — one or two sentences on why it fits this person",
      "starter_steps": ["string", "string", "string"],
      "match": 0
    }
  ]
}
"match" is an integer 0-100 estimating fit. Order from best match to worst. Be realistic and
encouraging; prefer paths with accessible entry routes. Do not invent specific company names.
`.trim();
