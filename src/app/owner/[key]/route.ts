import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { adminDb } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";

// The owner's private link: opens the app signed in to the owner's own account,
// with no email or code. Only a hash of the key is stored (public.owner_links),
// so neither the repo nor the database can be used to rebuild the link.
// Delete the row to switch the link off.
export async function GET(request: NextRequest, { params }: RouteContext<"/owner/[key]">) {
  const { key } = await params;
  const go = (path: string) => {
    const res = NextResponse.redirect(new URL(path, request.url));
    res.headers.set("Referrer-Policy", "no-referrer");
    res.headers.set("X-Robots-Tag", "noindex");
    res.headers.set("Cache-Control", "no-store");
    return res;
  };

  const admin = adminDb();
  const { data: link } = await admin
    .from("owner_links")
    .select("user_id")
    .eq("key_hash", createHash("sha256").update(key).digest("hex"))
    .maybeSingle();
  if (!link) return go("/login");

  const supabase = await createClient();
  const { data: { user: current } } = await supabase.auth.getUser();
  if (current?.id === link.user_id) return go("/#archive");

  const { data: owner } = await admin.auth.admin.getUserById(link.user_id);
  if (!owner.user?.email) return go("/login");
  // Makes a one-time token without sending an email, and spends it straight away.
  const { data: once } = await admin.auth.admin.generateLink({ type: "magiclink", email: owner.user.email });
  if (!once.properties) return go("/login");
  const { error } = await supabase.auth.verifyOtp({ token_hash: once.properties.hashed_token, type: "magiclink" });
  return go(error ? "/login" : "/#archive");
}
