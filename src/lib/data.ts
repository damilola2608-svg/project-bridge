import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Profile, UserMemory } from "@/lib/types";

/** The signed-in auth user, or null. Cached per request. */
export const getUser = cache(async () => {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** The signed-in user's profile row, or null. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  return (data as Profile) ?? null;
});

/** The signed-in user's AI memory row, or null. */
export const getMemory = cache(async (): Promise<UserMemory | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = createClient();
  const { data } = await supabase
    .from("user_memory")
    .select("*")
    .eq("user_id", user.id)
    .single();
  return (data as UserMemory) ?? null;
});
