"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { applicationStatusSchema } from "@/lib/validation";
import { XP_REWARDS } from "@/lib/xp";
import { grantBadge } from "@/lib/actions/profile";
import type { ActionResult } from "@/lib/actions/profile";

/** Save or unsave an opportunity (feature #10). */
export async function toggleSave(opportunityId: string, save: boolean): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  if (save) {
    const { error } = await supabase
      .from("saved_opportunities")
      .upsert({ user_id: user.id, opportunity_id: opportunityId }, { onConflict: "user_id,opportunity_id" });
    if (error) return { ok: false, error: error.message };
    await supabase.rpc("award_xp", { p_reason: "save_opportunity", p_amount: XP_REWARDS.save_opportunity });
  } else {
    const { error } = await supabase
      .from("saved_opportunities")
      .delete()
      .eq("user_id", user.id)
      .eq("opportunity_id", opportunityId);
    if (error) return { ok: false, error: error.message };
  }

  revalidatePath("/opportunities");
  revalidatePath("/dashboard");
  return { ok: true };
}

/**
 * Set an application status, creating the row if needed. Marking "applied"
 * (or further) awards XP once and grants the Go-Getter badge.
 */
export async function setApplicationStatus(
  opportunityId: string,
  status: string,
): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  const parsed = applicationStatusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, error: "Invalid status." };

  // Was there already an "applied or beyond" record? (avoid double XP)
  const { data: existing } = await supabase
    .from("applications")
    .select("status")
    .eq("user_id", user.id)
    .eq("opportunity_id", opportunityId)
    .maybeSingle();

  const { error } = await supabase
    .from("applications")
    .upsert(
      {
        user_id: user.id,
        opportunity_id: opportunityId,
        status: parsed.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,opportunity_id" },
    );
  if (error) return { ok: false, error: error.message };

  const wasApplied = existing && existing.status !== "saved";
  const nowApplied = parsed.data !== "saved";
  if (nowApplied && !wasApplied) {
    await supabase.rpc("award_xp", { p_reason: "apply_opportunity", p_amount: XP_REWARDS.apply_opportunity });
    await grantBadge(supabase, user.id, "go_getter");
  }

  revalidatePath("/opportunities");
  revalidatePath("/applications");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Remove an application from the tracker. */
export async function removeApplication(opportunityId: string): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  const { error } = await supabase
    .from("applications")
    .delete()
    .eq("user_id", user.id)
    .eq("opportunity_id", opportunityId);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  return { ok: true };
}
