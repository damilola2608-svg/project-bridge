import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/data";
import DiscoveryQuiz from "@/components/DiscoveryQuiz";
import PageHeader from "@/components/PageHeader";
import type { CareerRecommendation } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DiscoverPage() {
  const user = await getUser();
  const supabase = createClient();

  const { data: last } = await supabase
    .from("discovery_results")
    .select("recommendations, created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const previous = (last?.recommendations as CareerRecommendation[] | undefined) ?? null;

  return (
    <div className="mx-auto max-w-2xl px-5 py-6">
      <PageHeader
        title="Career discovery"
        subtitle="Answer a few questions and get AI-matched career paths to explore."
      />
      <DiscoveryQuiz previous={previous} />
    </div>
  );
}
