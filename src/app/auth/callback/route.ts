import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/profile";

// The email sign-in link lands here. It only works in the browser that asked
// for it (PKCE), so the email also carries a 6-digit code for other browsers.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/account";
  const supabase = await createClient();

  if (!code) return NextResponse.redirect(new URL("/login?error=link", url.origin));
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL("/login?error=link", url.origin));

  await ensureProfile(supabase, data.user);
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
