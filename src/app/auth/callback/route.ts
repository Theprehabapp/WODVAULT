import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The email sign-in link lands here. Exchange the code for a session, then
// create the profile from the details given at sign-up (first sign-in only).
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/account";
  const supabase = await createClient();

  if (!code) return NextResponse.redirect(new URL("/login?error=link", url.origin));
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL("/login?error=link", url.origin));

  const m = data.user.user_metadata ?? {};
  const { data: existing } = await supabase.from("profiles").select("id").eq("id", data.user.id).maybeSingle();
  if (!existing && m.full_name) {
    await supabase.from("profiles").insert({
      id: data.user.id,
      full_name: m.full_name,
      date_of_birth: m.date_of_birth || null,
      country: m.country || null,
      region: m.region || null,
      gym: m.gym || null,
      role: m.role || null,
      experience: m.experience || null,
      goal: m.goal || null,
      marketing_consent: m.marketing_consent === true,
    });
  }
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
