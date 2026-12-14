import { createClient } from "@/lib/supabase/client";

// Casts the signed-in user's vote. Voting the same way again removes the vote.
// Returns false when nobody is signed in.
export async function castVote(
  suggestionId: number,
  value: 1 | -1,
  currentVote: number
): Promise<boolean> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  if (currentVote === value) {
    await supabase
      .from("votes")
      .delete()
      .eq("suggestion_id", suggestionId)
      .eq("user_id", user.id);
  } else {
    await supabase
      .from("votes")
      .upsert(
        { suggestion_id: suggestionId, user_id: user.id, value },
        { onConflict: "suggestion_id,user_id" }
      );
  }
  return true;
}
