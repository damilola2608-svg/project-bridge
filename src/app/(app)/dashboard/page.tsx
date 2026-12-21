import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfile, getMemory, getUser } from "@/lib/data";
import { levelProgress } from "@/lib/xp";
import type { Badge } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getUser();
  const supabase = createClient();
  const [profile, memory] = await Promise.all([getProfile(), getMemory()]);
  if (!profile) return null;

  const [{ count: savedCount }, { count: appliedCount }, { data: discovery }, { data: badgeRows }] =
    await Promise.all([
      supabase.from("saved_opportunities").select("*", { count: "exact", head: true }).eq("user_id", user!.id),
      supabase
        .from("applications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user!.id)
        .neq("status", "saved"),
      supabase.from("discovery_results").select("id").eq("user_id", user!.id).limit(1),
      supabase.from("user_badges").select("badge:badges(*)").eq("user_id", user!.id),
    ]);

  const progress = levelProgress(profile.xp);
  const firstName = (profile.full_name ?? "there").split(" ")[0];
  const discoveryDone = (discovery ?? []).length > 0;
  const badges = (badgeRows ?? [])
    .map((r) => (r as unknown as { badge: Badge | null }).badge)
    .filter((b): b is Badge => Boolean(b));

  const nextSteps = [
    { done: profile.onboarding_complete, label: "Complete your profile", href: "/profile" },
    { done: discoveryDone, label: "Discover your career matches", href: "/discover" },
    { done: (savedCount ?? 0) > 0, label: "Save an opportunity", href: "/opportunities" },
    { done: (appliedCount ?? 0) > 0, label: "Apply to your first role", href: "/opportunities" },
  ];

  return (
    <div className="mx-auto max-w-2xl px-5 py-6">
      <h1 className="text-xl font-bold text-ink">Hi {firstName} 👋</h1>
      <p className="mt-1 text-sm text-ink-soft">Here&apos;s your progress so far.</p>

      {/* Level / XP / streak */}
      <div className="mt-5 card bg-gradient-to-br from-brand-600 to-brand-800 text-white ring-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-brand-100">Level</p>
            <p className="text-3xl font-extrabold">{progress.level}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-brand-100">Streak</p>
            <p className="text-3xl font-extrabold">{profile.streak_days}🔥</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs text-brand-100">
            <span>{profile.xp} XP</span>
            <span>{progress.intoLevel}/{progress.neededForNext} to level {progress.level + 1}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/25">
            <div className="h-full rounded-full bg-white" style={{ width: `${progress.pct}%` }} />
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Saved" value={savedCount ?? 0} href="/opportunities" />
        <Stat label="Applications" value={appliedCount ?? 0} href="/applications" />
        <Stat label="Badges" value={badges.length} href="#badges" />
      </div>

      {/* Next steps */}
      <section className="mt-6">
        <h2 className="mb-2 font-semibold text-ink">Your next steps</h2>
        <div className="card space-y-1">
          {nextSteps.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-slate-50"
            >
              <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${s.done ? "bg-green-100 text-green-700" : "bg-slate-100 text-ink-faint"}`}>
                {s.done ? "✓" : ""}
              </span>
              <span className={`text-sm ${s.done ? "text-ink-faint line-through" : "text-ink-soft"}`}>
                {s.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended careers from discovery/memory */}
      {memory?.recommended_careers && memory.recommended_careers.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 font-semibold text-ink">Careers you&apos;re exploring</h2>
          <div className="flex flex-wrap gap-2">
            {memory.recommended_careers.map((c) => (
              <span key={c} className="chip">{c}</span>
            ))}
          </div>
        </section>
      )}

      {/* Badges */}
      <section id="badges" className="mt-6">
        <h2 className="mb-2 font-semibold text-ink">Achievements</h2>
        {badges.length === 0 ? (
          <p className="card text-sm text-ink-faint">
            No badges yet — complete steps above to start earning them.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {badges.map((b) => (
              <div key={b.id} className="card text-center">
                <div className="text-2xl">{b.icon}</div>
                <p className="mt-1 text-sm font-semibold text-ink">{b.name}</p>
                <p className="text-xs text-ink-faint">{b.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Mentor nudge */}
      <section className="mt-6">
        <Link href="/mentor" className="card flex items-center gap-3 hover:bg-slate-50">
          <span className="text-2xl">💬</span>
          <div>
            <p className="font-semibold text-ink">Talk to your AI mentor</p>
            <p className="text-sm text-ink-soft">Get guidance tailored to your goals.</p>
          </div>
        </Link>
      </section>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="card text-center">
      <p className="text-2xl font-extrabold text-ink">{value}</p>
      <p className="text-xs text-ink-faint">{label}</p>
    </Link>
  );
}
