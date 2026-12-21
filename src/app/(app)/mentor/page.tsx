import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/data";
import MentorChat from "@/components/MentorChat";
import type { Message } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MentorPage() {
  const user = await getUser();
  const supabase = createClient();

  // Resume the most recent conversation, if any.
  const { data: conv } = await supabase
    .from("conversations")
    .select("id")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let messages: Message[] = [];
  if (conv?.id) {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conv.id)
      .order("created_at", { ascending: true });
    messages = (data as Message[]) ?? [];
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-5rem)] max-w-2xl flex-col px-4 py-4 sm:h-[calc(100vh-1.5rem)]">
      <MentorChat
        initialConversationId={conv?.id ?? null}
        initialMessages={messages}
      />
    </div>
  );
}
