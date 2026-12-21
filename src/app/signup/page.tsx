import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-white">
      <Suspense fallback={<div className="p-8 text-sm text-ink-faint">Loading…</div>}>
        <AuthForm mode="signup" />
      </Suspense>
    </main>
  );
}
