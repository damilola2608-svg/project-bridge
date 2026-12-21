import { redirect } from "next/navigation";
import { getProfile, getUser } from "@/lib/data";
import OnboardingForm from "@/components/OnboardingForm";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const profile = await getProfile();
  if (profile?.onboarding_complete) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-lg px-5 py-10">
        <span className="chip">Welcome 👋</span>
        <h1 className="mt-4 text-2xl font-bold text-ink">Let&apos;s set you up</h1>
        <p className="mt-1 text-sm text-ink-soft">
          A few quick details so your mentor and recommendations fit you. You can change these
          anytime.
        </p>
        <OnboardingForm defaultName={profile?.full_name ?? ""} />
      </div>
    </main>
  );
}
