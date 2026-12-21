"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { runDiscovery } from "@/lib/ai/coordinator";
import { AiNotConfiguredError } from "@/lib/ai/provider";
import { discoveryAnswersSchema } from "@/lib/validation";
import { XP_REWARDS } from "@/lib/xp";
import { grantBadge } from "@/lib/actions/profile";
import type { CareerRecommendation } from "@/lib/types";

export type DiscoveryResult =
  | { ok: true; recommendations: CareerRecommendation[] }
  | { ok: false; error: string };

export async function submitDiscovery(
  answers: Record<string, string>,
): Promise<DiscoveryResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  const parsed = discoveryAnswersSchema.safeParse({ answers });
  if (!parsed.success) return { ok: false, error: "Please answer the questions first." };

  let recommendations: CareerRecommendation[];
  try {
    recommendations = await runDiscovery(parsed.data.answers);
  } catch (err) {
    if (err instanceof AiNotConfiguredError) {
      return {
        ok: false,
        error:
          "Career discovery needs the AI configured. Add ANTHROPIC_API_KEY to the server environment.",
      };
    }
    return { ok: false, error: "Could not generate recommendations. Please try again." };
  }

  // Persist the result.
  await supabase.from("discovery_results").insert({
    user_id: user.id,
    answers: parsed.data.answers,
    recommendations,
  });

  // Feed personalisation memory (#19): store top careers for the mentor to use.
  await supabase
    .from("user_memory")
    .update({
      recommended_careers: recommendations.map((r) => r.title).slice(0, 4),
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id);

  await supabase.rpc("award_xp", {
    p_reason: "complete_discovery",
    p_amount: XP_REWARDS.complete_discovery,
  });
  await grantBadge(supabase, user.id, "self_aware");

  revalidatePath("/discover");
  revalidatePath("/dashboard");
  return { ok: true, recommendations };
}
