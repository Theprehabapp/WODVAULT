"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { billingReady, priceFor, stripe } from "@/lib/stripe/server";

async function origin() {
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
}

export async function startCheckout(form: FormData) {
  const plan = form.get("plan") === "yearly" ? "yearly" : "monthly";
  if (!billingReady()) redirect("/account?billing=soon");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: ent } = await supabase.from("entitlements").select("stripe_customer_id").eq("user_id", user.id).maybeSingle();

  const base = await origin();
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceFor(plan), quantity: 1 }],
    customer: ent?.stripe_customer_id ?? undefined,
    customer_email: ent?.stripe_customer_id ? undefined : user.email,
    client_reference_id: user.id,
    subscription_data: { metadata: { user_id: user.id } },
    allow_promotion_codes: true,
    success_url: `${base}/account?billing=success`,
    cancel_url: `${base}/account`,
  });
  redirect(session.url ?? "/account");
}

export async function openPortal() {
  if (!billingReady()) redirect("/account");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: ent } = await supabase.from("entitlements").select("stripe_customer_id").eq("user_id", user.id).maybeSingle();
  if (!ent?.stripe_customer_id) redirect("/account");
  const session = await stripe().billingPortal.sessions.create({
    customer: ent.stripe_customer_id,
    return_url: `${await origin()}/account`,
  });
  redirect(session.url);
}
