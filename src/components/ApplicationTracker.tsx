"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { setApplicationStatus, removeApplication } from "@/lib/actions/opportunities";
import type { Application, ApplicationStatus } from "@/lib/types";

const STATUSES: { key: ApplicationStatus; label: string; color: string }[] = [
  { key: "saved", label: "Saved", color: "bg-slate-100 text-slate-700" },
  { key: "applied", label: "Applied", color: "bg-brand-50 text-brand-700" },
  { key: "interviewing", label: "Interviewing", color: "bg-amber-50 text-amber-700" },
  { key: "offer", label: "Offer", color: "bg-green-50 text-green-700" },
  { key: "rejected", label: "Rejected", color: "bg-red-50 text-red-700" },
];

export default function ApplicationTracker({ applications }: { applications: Application[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function change(opportunityId: string, status: string) {
    startTransition(async () => {
      await setApplicationStatus(opportunityId, status);
      router.refresh();
    });
  }
  function remove(opportunityId: string) {
    startTransition(async () => {
      await removeApplication(opportunityId);
      router.refresh();
    });
  }

  if (applications.length === 0) {
    return (
      <div className="card text-center">
        <div className="text-3xl">🎯</div>
        <p className="mt-2 text-sm text-ink-soft">
          You haven&apos;t tracked any opportunities yet.
        </p>
        <Link href="/opportunities" className="btn-primary mt-4 inline-flex">
          Browse opportunities
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {applications.map((app) => {
        const opp = app.opportunity;
        return (
          <div key={app.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold text-ink">{opp?.title ?? "Opportunity"}</h3>
                <p className="text-sm text-ink-soft">{opp?.organization}</p>
              </div>
              <button
                onClick={() => remove(app.opportunity_id)}
                disabled={pending}
                className="text-xs text-ink-faint hover:text-red-600"
                aria-label="Remove"
              >
                Remove
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => change(app.opportunity_id, s.key)}
                  disabled={pending}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
                    app.status === s.key
                      ? `${s.color} ring-transparent`
                      : "bg-white text-ink-faint ring-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
