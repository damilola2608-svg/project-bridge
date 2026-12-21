"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleSave, setApplicationStatus } from "@/lib/actions/opportunities";
import type { Opportunity, OpportunityType } from "@/lib/types";

export interface OppItem {
  opp: Opportunity;
  match: number;
  saved: boolean;
  status: string | null;
}

const TYPE_LABELS: Record<OpportunityType | "all", string> = {
  all: "All",
  job: "Jobs",
  internship: "Internships",
  scholarship: "Scholarships",
  competition: "Competitions",
  training: "Training",
  freelance: "Freelance",
};

const TYPE_FILTERS = ["all", "job", "internship", "scholarship", "competition", "training", "freelance"] as const;

export default function OpportunityList({ items }: { items: OppItem[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof TYPE_FILTERS)[number]>("all");
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (filter !== "all" && it.opp.type !== filter) return false;
      if (!q) return true;
      return (
        it.opp.title.toLowerCase().includes(q) ||
        it.opp.organization.toLowerCase().includes(q) ||
        it.opp.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, filter, query]);

  function act(fn: () => Promise<{ ok: boolean; error?: string }>, id: string) {
    setBusyId(id);
    startTransition(async () => {
      await fn();
      setBusyId(null);
      router.refresh();
    });
  }

  return (
    <div>
      <input
        className="input mb-3"
        placeholder="Search opportunities…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {TYPE_FILTERS.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${
              filter === t ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-ink-soft ring-slate-200"
            }`}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.length === 0 && (
          <p className="card text-center text-sm text-ink-faint">No opportunities match that filter.</p>
        )}
        {visible.map(({ opp, match, saved, status }) => (
          <div key={opp.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="chip capitalize">{opp.type}</span>
                  {opp.verified && <span className="text-xs text-green-600">✓ Verified</span>}
                </div>
                <h3 className="mt-1.5 font-semibold text-ink">{opp.title}</h3>
                <p className="text-sm text-ink-soft">
                  {opp.organization}
                  {opp.location ? ` · ${opp.location}` : ""}
                  {opp.remote ? " · Remote" : ""}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-lg font-bold text-brand-600">{match}%</div>
                <div className="text-[10px] uppercase tracking-wide text-ink-faint">match</div>
              </div>
            </div>

            <p className="mt-2 text-sm text-ink-soft">{opp.description}</p>

            {opp.deadline && (
              <p className="mt-2 text-xs font-medium text-amber-600">
                Deadline: {new Date(opp.deadline).toLocaleDateString()}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                onClick={() => act(() => toggleSave(opp.id, !saved), opp.id)}
                disabled={pending && busyId === opp.id}
                className={saved ? "btn-primary" : "btn-ghost"}
              >
                {saved ? "★ Saved" : "☆ Save"}
              </button>

              {status && status !== "saved" ? (
                <span className="chip capitalize">Status: {status}</span>
              ) : (
                <button
                  onClick={() => act(() => setApplicationStatus(opp.id, "applied"), opp.id)}
                  disabled={pending && busyId === opp.id}
                  className="btn-ghost"
                >
                  Mark as applied
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
