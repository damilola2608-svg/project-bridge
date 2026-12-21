"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitDiscovery } from "@/lib/actions/discovery";
import type { CareerRecommendation } from "@/lib/types";

const QUESTIONS: { id: string; q: string; options: string[] }[] = [
  {
    id: "What kind of activities energise you most?",
    q: "What kind of activities energise you most?",
    options: ["Solving problems & logic", "Creating & designing", "Helping & teaching people", "Organising & leading", "Building things with my hands"],
  },
  {
    id: "How do you prefer to work?",
    q: "How do you prefer to work?",
    options: ["On my own, deep focus", "In a close team", "Talking to many people", "A mix of all"],
  },
  {
    id: "Which subjects do you enjoy?",
    q: "Which subjects do you enjoy?",
    options: ["Maths & science", "Art & languages", "Business & money", "Technology & computers", "Social & health"],
  },
  {
    id: "What matters most in a career?",
    q: "What matters most in a career for you?",
    options: ["Good income", "Making an impact", "Creativity & freedom", "Stability & growth"],
  },
  {
    id: "How comfortable are you with technology?",
    q: "How comfortable are you with technology?",
    options: ["Very — I love tech", "Fairly comfortable", "Still learning", "Prefer non-tech work"],
  },
];

export default function DiscoveryQuiz({ previous }: { previous: CareerRecommendation[] | null }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<CareerRecommendation[] | null>(previous);
  const [showQuiz, setShowQuiz] = useState(previous === null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function choose(option: string) {
    const q = QUESTIONS[step];
    const nextAnswers = { ...answers, [q.id]: option };
    setAnswers(nextAnswers);
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      submit(nextAnswers);
    }
  }

  function submit(finalAnswers: Record<string, string>) {
    setError(null);
    startTransition(async () => {
      const res = await submitDiscovery(finalAnswers);
      if (res.ok) {
        setResults(res.recommendations);
        setShowQuiz(false);
        router.refresh();
      } else {
        setError(res.error);
      }
    });
  }

  function restart() {
    setStep(0);
    setAnswers({});
    setResults(null);
    setShowQuiz(true);
    setError(null);
  }

  if (pending) {
    return (
      <div className="card text-center">
        <div className="text-3xl">🧭</div>
        <p className="mt-2 text-sm text-ink-soft">Matching you to career paths…</p>
      </div>
    );
  }

  if (!showQuiz && results) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-ink">Your matched careers</h2>
          <button onClick={restart} className="text-sm font-semibold text-brand-700">Retake</button>
        </div>
        {results.map((r) => (
          <div key={r.title} className="card">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold text-ink">{r.title}</h3>
              <span className="chip shrink-0">{r.match}% match</span>
            </div>
            <p className="mt-1.5 text-sm text-ink-soft">{r.why}</p>
            {r.starter_steps.length > 0 && (
              <>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-faint">Start here</p>
                <ul className="mt-1 space-y-1">
                  {r.starter_steps.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-ink-soft">
                      <span className="text-brand-600">→</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        ))}
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      </div>
    );
  }

  const q = QUESTIONS[step];
  return (
    <div className="card">
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-brand-600 transition-all"
          style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
        />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
        Question {step + 1} of {QUESTIONS.length}
      </p>
      <h2 className="mt-1 text-lg font-semibold text-ink">{q.q}</h2>
      <div className="mt-4 space-y-2">
        {q.options.map((opt) => (
          <button
            key={opt}
            onClick={() => choose(opt)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-medium text-ink-soft transition hover:border-brand-500 hover:bg-brand-50"
          >
            {opt}
          </button>
        ))}
      </div>
      {step > 0 && (
        <button onClick={() => setStep(step - 1)} className="mt-4 text-sm text-ink-faint">
          ← Back
        </button>
      )}
      {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
