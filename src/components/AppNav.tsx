"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard", label: "Home", icon: "🏠" },
  { href: "/mentor", label: "Mentor", icon: "💬" },
  { href: "/discover", label: "Discover", icon: "🧭" },
  { href: "/opportunities", label: "Jobs", icon: "🎯" },
  { href: "/profile", label: "Me", icon: "🙂" },
];

export default function AppNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white p-4 sm:block">
        <div className="mb-6 flex items-center gap-2 px-2 font-bold text-brand-700">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white">B</span>
          Project Bridge
        </div>
        <nav className="space-y-1">
          {TABS.map((t) => {
            const active = pathname.startsWith(t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                  active ? "bg-brand-50 text-brand-700" : "text-ink-soft hover:bg-slate-50"
                }`}
              >
                <span aria-hidden>{t.icon}</span>
                {t.label}
              </Link>
            );
          })}
        </nav>
        <form action="/auth/signout" method="post" className="mt-6 px-1">
          <button className="text-sm text-ink-faint hover:text-ink">Sign out</button>
        </form>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur sm:hidden"
        aria-label="Primary"
      >
        {TABS.map((t) => {
          const active = pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                active ? "text-brand-700" : "text-ink-faint"
              }`}
            >
              <span className="text-lg" aria-hidden>{t.icon}</span>
              {t.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
