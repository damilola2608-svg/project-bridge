import Link from "next/link";

const FEATURES = [
  { icon: "🧭", title: "Discover your path", body: "A guided quiz and AI recommendations help you find careers that fit you." },
  { icon: "💬", title: "AI mentor that remembers", body: "A personal mentor that knows your goals and picks up where you left off." },
  { icon: "🎯", title: "Real opportunities", body: "Jobs, internships, scholarships and more — matched and tracked in one place." },
  { icon: "🔥", title: "Grow every day", body: "Earn XP, keep streaks and watch your progress on a simple dashboard." },
];

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-brand-700">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white">B</span>
          Project Bridge
        </div>
        <Link href="/login" className="text-sm font-semibold text-brand-700">
          Sign in
        </Link>
      </header>

      <section className="mt-14 text-center">
        <span className="chip">For students & early-career professionals</span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Bridge the gap between
          <span className="text-brand-600"> where you are </span>
          and the career you want.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-ink-soft">
          Project Bridge is your AI-powered career companion. Discover a direction, get guidance
          that remembers you, find real opportunities and build momentum — all in one place, on any
          phone.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/signup" className="btn-primary w-full sm:w-auto">
            Get started — it&apos;s free
          </Link>
          <Link href="/login" className="btn-ghost w-full sm:w-auto">
            I already have an account
          </Link>
        </div>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <div key={f.title} className="card">
            <div className="text-2xl">{f.icon}</div>
            <h3 className="mt-2 font-semibold text-ink">{f.title}</h3>
            <p className="mt-1 text-sm text-ink-soft">{f.body}</p>
          </div>
        ))}
      </section>

      <footer className="mt-16 border-t border-slate-200 pt-6 text-center text-xs text-ink-faint">
        Project Bridge · Built for opportunity, everywhere.
      </footer>
    </main>
  );
}
