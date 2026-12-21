"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { onboardingSchema, profileUpdateSchema } from "@/lib/validation";
import { XP_REWARDS } from "@/lib/xp";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function completeOnboarding(formData: FormData): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  const parsed = onboardingSchema.safeParse({
    full_name: formData.get("full_name"),
    location: formData.get("location") ?? "",
    experience_level: formData.get("experience_level"),
    interests: splitList(formData.get("interests")),
    skills: splitList(formData.get("skills")),
    goals: formData.get("goals") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) };
  }
  const input = parsed.data;

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: input.full_name,
      location: input.location,
      experience_level: input.experience_level,
      interests: input.interests,
      skills: input.skills,
      onboarding_complete: true,
    })
    .eq("id", user.id);
  if (profileError) return { ok: false, error: profileError.message };

  // Seed AI memory with goals so the mentor starts personalised.
  await supabase
    .from("user_memory")
    .update({ goals: input.goals, current_focus: input.goals, updated_at: new Date().toISOString() })
    .eq("user_id", user.id);

  await supabase.rpc("award_xp", {
    p_reason: "complete_onboarding",
    p_amount: XP_REWARDS.complete_onboarding,
  });
  await grantBadge(supabase, user.id, "first_steps");

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  const parsed = profileUpdateSchema.safeParse({
    full_name: formData.get("full_name"),
    headline: formData.get("headline") ?? "",
    bio: formData.get("bio") ?? "",
    location: formData.get("location") ?? "",
    interests: splitList(formData.get("interests")),
    skills: splitList(formData.get("skills")),
    experience_level: formData.get("experience_level"),
  });
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const { error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", user.id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { ok: true };
}

// ---- helpers ----------------------------------------------------------------

function splitList(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20);
}

function firstIssue(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Invalid input.";
}

/** Best-effort badge grant; never blocks the main flow. */
export async function grantBadge(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  slug: string,
) {
  const { data: badge } = await supabase
    .from("badges")
    .select("id")
    .eq("slug", slug)
    .single();
  if (badge?.id) {
    await supabase
      .from("user_badges")
      .upsert({ user_id: userId, badge_id: badge.id }, { onConflict: "user_id,badge_id" });
  }
}
