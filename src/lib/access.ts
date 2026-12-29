import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface Viewer {
  userId: string;
  name: string;
  paid: boolean;
  status: string;
  trialDaysLeft: number | null;
  division: "men" | "women" | null;
}

// Who is looking, and whether they get the paid layer. Null when signed out.
export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const [{ data: profile }, { data: ent }] = await Promise.all([
    supabase.from("profiles").select("full_name, division").eq("id", user.id).maybeSingle(),
    supabase.from("entitlements").select("plan, status, trial_ends_at").eq("user_id", user.id).maybeSingle(),
  ]);
  const now = Date.now();
  const trialEnd = ent?.trial_ends_at ? new Date(ent.trial_ends_at).getTime() : null;
  const trialing = ent?.status === "trialing" && trialEnd !== null && trialEnd >= now;
  const paid = !!ent && ent.plan !== "free" && (ent.status === "active" || trialing);
  return {
    userId: user.id,
    name: profile?.full_name ?? user.email ?? "",
    paid,
    status: ent?.status ?? "none",
    division: profile?.division === "men" || profile?.division === "women" ? profile.division : null,
    trialDaysLeft: trialing && trialEnd ? Math.max(0, Math.ceil((trialEnd - now) / 86_400_000)) : null,
  };
}
