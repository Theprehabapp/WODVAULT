import "server-only";
import Stripe from "stripe";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/supabase/server";

// Billing is off until the keys and both price ids are set in Vercel.
export function billingReady() {
  return !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_MONTHLY && process.env.STRIPE_PRICE_YEARLY);
}

export function stripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY ?? "");
}

export function priceFor(plan: "monthly" | "yearly") {
  return plan === "monthly" ? process.env.STRIPE_PRICE_MONTHLY : process.env.STRIPE_PRICE_YEARLY;
}

// Service-role client. Only the webhook writes entitlements.
export function adminDb() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY ?? "";
  return createAdmin(supabaseUrl(), key, { auth: { persistSession: false } });
}
