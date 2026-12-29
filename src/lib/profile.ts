import "server-only";
import type { SupabaseClient, User } from "@supabase/supabase-js";

// Create the profile from the details given at sign-up, on first sign-in only.
// Inserting the profile starts the 7-day trial (database trigger).
export async function ensureProfile(supabase: SupabaseClient, user: User) {
  const m = user.user_metadata ?? {};
  const { data: existing } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (existing || !m.full_name) return;
  await supabase.from("profiles").insert({
    id: user.id,
    full_name: m.full_name,
    date_of_birth: m.date_of_birth || null,
    country: m.country || null,
    region: m.region || null,
    gym: m.gym || null,
    role: m.role || null,
    division: m.division === "men" || m.division === "women" ? m.division : null,
    experience: m.experience || null,
    goal: m.goal || null,
    marketing_consent: m.marketing_consent === true,
  });
}
