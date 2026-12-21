import { redirect } from "next/navigation";
import AppNav from "@/components/AppNav";
import { getProfile, getUser } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  const profile = await getProfile();
  // First-time users must finish onboarding before using the app.
  if (profile && !profile.onboarding_complete) {
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppNav />
      <main className="min-w-0 flex-1 pb-20 sm:pb-6">{children}</main>
    </div>
  );
}
