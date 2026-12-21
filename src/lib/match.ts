import type { Opportunity, Profile } from "@/lib/types";

/**
 * Lightweight, explainable match score (feature #10). Not ML — a transparent
 * heuristic over tag/interest/skill overlap plus experience fit. Returns 0-100.
 * Kept pure and deterministic so it is easy to reason about and test.
 */
export function matchScore(opp: Opportunity, profile: Profile | null): number {
  if (!profile) return 50;

  const haystack = normaliseSet([...profile.interests, ...profile.skills]);
  const oppTerms = normaliseSet([...opp.tags, opp.title, opp.type]);

  let overlap = 0;
  for (const term of oppTerms) {
    if (haystack.has(term)) overlap += 1;
  }

  // Base from overlap (each hit worth up to ~18 points, capped).
  let score = Math.min(70, overlap * 18);

  // Experience fit: entry-level content suits students/entry users.
  const entrySignals = ["entry-level", "internship", "beginner", "training", "scholarship"];
  const isEntry = [...oppTerms].some((t) => entrySignals.includes(t));
  if ((profile.experience_level === "student" || profile.experience_level === "entry") && isEntry) {
    score += 18;
  }
  if (profile.experience_level === "mid" && opp.type === "job") score += 10;

  // Remote is broadly accessible; small nudge for low-data/location flexibility.
  if (opp.remote) score += 6;

  // Everyone gets a small baseline so nothing shows 0%.
  score = Math.max(score, 20);

  return Math.min(100, Math.round(score));
}

function normaliseSet(values: string[]): Set<string> {
  return new Set(
    values
      .filter(Boolean)
      .flatMap((v) => v.toLowerCase().split(/[\s,/]+/))
      .map((v) => v.trim())
      .filter((v) => v.length > 1),
  );
}
