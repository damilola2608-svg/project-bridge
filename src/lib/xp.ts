// Gamification logic (features #21, #22). Pure functions here; the server action
// in src/lib/actions/xp.ts persists events and updates the profile.

export const XP_REWARDS = {
  complete_onboarding: 50,
  complete_discovery: 40,
  mentor_message: 5,
  save_opportunity: 10,
  apply_opportunity: 25,
  daily_visit: 5,
} as const;

export type XpReason = keyof typeof XP_REWARDS;

/**
 * Level curve: each level needs a bit more than the last. Level n requires
 * 100 * n * (n-1) / 2 cumulative XP (triangular). Simple and readable.
 */
export function levelForXp(xp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level += 1;
  return level;
}

export function xpForLevel(level: number): number {
  return (100 * level * (level - 1)) / 2;
}

export function levelProgress(xp: number): {
  level: number;
  intoLevel: number;
  neededForNext: number;
  pct: number;
} {
  const level = levelForXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const intoLevel = xp - base;
  const neededForNext = next - base;
  const pct = Math.round((intoLevel / neededForNext) * 100);
  return { level, intoLevel, neededForNext, pct };
}

/** Days between two ISO dates (UTC calendar days). */
export function dayDiff(fromIso: string, toIso: string): number {
  const a = new Date(fromIso + "T00:00:00Z").getTime();
  const b = new Date(toIso + "T00:00:00Z").getTime();
  return Math.round((b - a) / 86_400_000);
}

export function nextStreak(
  lastActiveDate: string | null,
  today: string,
  currentStreak: number,
): number {
  if (!lastActiveDate) return 1;
  const diff = dayDiff(lastActiveDate, today);
  if (diff <= 0) return Math.max(currentStreak, 1); // same day
  if (diff === 1) return currentStreak + 1; // consecutive day
  return 1; // streak broken
}
