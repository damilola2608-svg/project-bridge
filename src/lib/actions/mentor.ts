"use server";

import { createClient } from "@/lib/supabase/server";
import { getProfile, getMemory } from "@/lib/data";
import { runMentor } from "@/lib/ai/coordinator";
import { AiNotConfiguredError, type ChatTurn } from "@/lib/ai/provider";
import { mentorMessageSchema } from "@/lib/validation";
import { XP_REWARDS } from "@/lib/xp";
import { grantBadge } from "@/lib/actions/profile";
import type { Message } from "@/lib/types";

export type MentorResult =
  | { ok: true; conversationId: string; assistant: Message }
  | { ok: false; error: string };

export async function sendMentorMessage(
  conversationId: string | undefined,
  content: string,
): Promise<MentorResult> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  const parsed = mentorMessageSchema.safeParse({ conversationId, content });
  if (!parsed.success) return { ok: false, error: "Please type a message first." };

  let convId = conversationId;
  if (!convId) {
    const { data: conv, error } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, title: content.slice(0, 48) })
      .select("id")
      .single();
    if (error || !conv) return { ok: false, error: `Could not start a conversation: ${error?.message ?? "unknown"}` };
    convId = conv.id as string;
  }

  const { error: userMsgErr } = await supabase.from("messages").insert({
    conversation_id: convId, role: "user", content,
  });
  if (userMsgErr) return { ok: false, error: `DB: ${userMsgErr.message}` };

  const { data: history } = await supabase
    .from("messages").select("role, content")
    .eq("conversation_id", convId)
    .order("created_at", { ascending: true }).limit(20);

  const turns: ChatTurn[] = (history ?? []).map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content as string,
  }));

  const [profile, memory] = await Promise.all([getProfile(), getMemory()]);

  let assistantText: string;
  try {
    assistantText = await runMentor(turns, { profile, memory });
  } catch (err) {
    if (err instanceof AiNotConfiguredError) {
      return { ok: false, error: "AI not configured. Set GOOGLE_API_KEY on the server." };
    }
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: `AI call failed: ${msg}` };
  }

  if (!assistantText) {
    return { ok: false, error: "AI returned empty text." };
  }

  const { data: assistantMsg, error: aErr } = await supabase
    .from("messages")
    .insert({ conversation_id: convId, role: "assistant", content: assistantText })
    .select("*").single();
  if (aErr || !assistantMsg) return { ok: false, error: `Save reply: ${aErr?.message ?? "unknown"}` };

  await supabase.rpc("award_xp", { p_reason: "mentor_message", p_amount: XP_REWARDS.mentor_message });
  await grantBadge(supabase, user.id, "curious_mind");

  return { ok: true, conversationId: convId, assistant: assistantMsg as Message };
}
