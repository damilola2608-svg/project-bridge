import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/data";
import ApplicationTracker from "@/components/ApplicationTracker";
import PageHeader from "@/components/PageHeader";
import type { Application } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  const user = await getUser();
  const supabase = createClient();

  const { data } = await supabase
    .from("applications")
    .select("*, opportunity:opportunities(*)")
    .eq("user_id", user!.id)
    .order("updated_at", { ascending: false });

  const applications = (data as Application[]) ?? [];

  return (
    <div className="mx-auto max-w-2xl px-5 py-6">
      <PageHeader
        title="Your applications"
        subtitle="Track everything you've applied to, from saved to offer."
      />
      <ApplicationTracker applications={applications} />
    </div>
  );
}
