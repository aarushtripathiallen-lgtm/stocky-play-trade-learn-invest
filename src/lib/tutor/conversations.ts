
import type { SupabaseClient } from "@supabase/supabase-js";

export type TutorConversation = {
  id: string;
  title: string;
  updated_at: string;
  created_at: string;
};

export type TutorConversationData = {
  id: string;
  title: string;
  messages: unknown[];
  translations: Record<string, string>;
  message_languages: Record<string, string>;
  created_at: string;
  updated_at: string;
};

type ConversationSave = {
  title: string;
  messages: unknown[];
  translations: Record<string, string>;
  message_languages: Record<string, string>;
};

export async function listTutorConversations(
  supabase: SupabaseClient,
): Promise<TutorConversation[]> {
  const { data, error } = await supabase
    .from("tutor_conversations")
    .select("id, title, updated_at, created_at")
    .order("updated_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as TutorConversation[];
}

export async function createTutorConversation(
  supabase: SupabaseClient,
  userId: string,
  title = "New conversation",
): Promise<TutorConversation> {
  const { data, error } = await supabase
    .from("tutor_conversations")
    .insert({
      user_id: userId,
      title,
    })
    .select("id, title, updated_at, created_at")
    .single();

  if (error) throw error;

  return data as TutorConversation;
}

export async function loadTutorConversation(
  supabase: SupabaseClient,
  conversationId: string,
): Promise<TutorConversationData> {
  const { data, error } = await supabase
    .from("tutor_conversations")
    .select(
      "id, title, messages, translations, message_languages, created_at, updated_at",
    )
    .eq("id", conversationId)
    .single();

  if (error) throw error;

  return data as TutorConversationData;
}

export async function saveTutorConversation(
  supabase: SupabaseClient,
  conversationId: string,
  values: ConversationSave,
): Promise<void> {
  const { error } = await supabase
    .from("tutor_conversations")
    .update({
      title: values.title,
      messages: values.messages,
      translations: values.translations,
      message_languages: values.message_languages,
      updated_at: new Date().toISOString(),
    })
    .eq("id", conversationId);

  if (error) throw error;
}

export async function deleteTutorConversation(
  supabase: SupabaseClient,
  conversationId: string,
): Promise<void> {
  const { error } = await supabase
    .from("tutor_conversations")
    .delete()
    .eq("id", conversationId);

  if (error) throw error;
}
