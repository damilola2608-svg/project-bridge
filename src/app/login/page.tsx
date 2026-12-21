import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-white">
      <Suspense fallback={<div className="p-8 text-sm text-ink-faint">Loading…</div>}>
        <AuthForm mode="login" />
      </Suspense>
    </main>
  );
}
