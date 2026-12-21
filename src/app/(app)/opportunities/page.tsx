import { createClient } from "@/lib/supabase/server";
import { getProfile, getUser } from "@/lib/data";
import { matchScore } from "@/lib/match";
import OpportunityList from "@/components/OpportunityList";
import PageHeader from "@/components/PageHeader";
import type { Opportunity } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OpportunitiesPage() {
  const user = await getUser();
  const supabase = createClient();
  const profile = await getProfile();

  const [{ data: opps }, { data: saved }, { data: apps }] = await Promise.all([
    supabase.from("opportunities").select("*").order("created_at", { ascending: false }),
    supabase.from("saved_opportunities").select("opportunity_id").eq("user_id", user!.id),
    supabase.from("applications").select("opportunity_id, status").eq("user_id", user!.id),
  ]);

  const savedIds = new Set((saved ?? []).map((s) => s.opportunity_id as string));
  const statusByOpp = new Map(
    (apps ?? []).map((a) => [a.opportunity_id as string, a.status as string]),
  );

  const items = ((opps as Opportunity[]) ?? [])
    .map((o) => ({
      opp: o,
      match: matchScore(o, profile),
      saved: savedIds.has(o.id),
      status: statusByOpp.get(o.id) ?? null,
    }))
    .sort((a, b) => b.match - a.match);

  return (
    <div className="mx-auto max-w-2xl px-5 py-6">
      <PageHeader
        title="Opportunities"
        subtitle="Jobs, internships, scholarships and more — ranked by how well they fit you."
      />
      <OpportunityList items={items} />
    </div>
  );
}
