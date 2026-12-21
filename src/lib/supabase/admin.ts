import { createClient as createServiceClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client. SERVER ONLY. Bypasses RLS, so it must never be
 * imported into client code. Used sparingly for trusted operations such as
 * awarding XP after a validated action.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  }
  return createServiceClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
