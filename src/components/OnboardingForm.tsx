"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { completeOnboarding } from "@/lib/actions/profile";

const INTEREST_SUGGESTIONS = [
  "Technology", "Design", "Business", "Healthcare", "Education",
  "Finance", "Marketing", "Engineering", "Writing", "Data",
];

const LEVELS = [
  { value: "student", label: "Student" },
  { value: "entry", label: "Just starting" },
  { value: "mid", label: "Some experience" },
  { value: "senior", label: "Experienced" },
];

export default function OnboardingForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [interests, setInterests] = useState<string[]>([]);

  function toggleInterest(tag: string) {
    setInterests((cur) =>
      cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag],
    );
  }

  function onSubmit(formData: FormData) {
    formData.set("interests", interests.join(","));
    setError(null);
    startTransition(async () => {
      const res = await completeOnboarding(formData);
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <form action={onSubmit} className="mt-6 space-y-5">
      <div>
        <label className="label" htmlFor="full_name">Your name</label>
        <input id="full_name" name="full_name" className="input" defaultValue={defaultName} required />
      </div>

      <div>
        <label className="label" htmlFor="location">Where are you based? (optional)</label>
        <input id="location" name="location" className="input" placeholder="e.g. Lagos, Nigeria" />
      </div>

      <div>
        <span className="label">Where are you in your journey?</span>
        <div className="grid grid-cols-2 gap-2">
          {LEVELS.map((l, i) => (
            <label key={l.value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
              <input
                type="radio"
                name="experience_level"
                value={l.value}
                defaultChecked={i === 0}
                className="accent-brand-600"
              />
              {l.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <span className="label">What interests you? (tap any)</span>
        <div className="flex flex-wrap gap-2">
          {INTEREST_SUGGESTIONS.map((tag) => {
            const on = interests.includes(tag);
            return (
              <button
                type="button"
                key={tag}
                onClick={() => toggleInterest(tag)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${
                  on ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-ink-soft ring-slate-200"
                }`}
                aria-pressed={on}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="skills">Any skills so far? (comma-separated, optional)</label>
        <input id="skills" name="skills" className="input" placeholder="e.g. Excel, writing, Python" />
      </div>

      <div>
        <label className="label" htmlFor="goals">What&apos;s your goal right now? (optional)</label>
        <textarea id="goals" name="goals" className="input" rows={3} placeholder="e.g. Land my first tech internship within 6 months" />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Setting up…" : "Finish & enter Project Bridge"}
      </button>
    </form>
  );
}
