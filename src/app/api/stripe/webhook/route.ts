import type Stripe from "stripe";
import { adminDb, stripe } from "@/lib/stripe/server";

// Stripe tells us when a subscription starts, changes or ends. This is the only
// place that writes paid status to the database.
const statusMap: Record<string, string> = {
  trialing: "trialing",
  active: "active",
  past_due: "past_due",
  unpaid: "past_due",
  canceled: "canceled",
  incomplete_expired: "canceled",
  paused: "canceled",
};

async function sync(sub: Stripe.Subscription, userIdHint?: string | null) {
  const db = adminDb();
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  let userId = userIdHint ?? sub.metadata?.user_id ?? null;
  if (!userId) {
    const { data } = await db.from("entitlements").select("user_id").eq("stripe_customer_id", customer).maybeSingle();
    userId = data?.user_id ?? null;
  }
  if (!userId) return;
  const status = statusMap[sub.status];
  if (!status) return; // incomplete: wait for the next event
  const periodEnd = sub.items.data[0]?.current_period_end;
  await db.from("entitlements").upsert({
    user_id: userId,
    plan: status === "canceled" ? "free" : "premium",
    status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    stripe_customer_id: customer,
    stripe_subscription_id: sub.id,
    updated_at: new Date().toISOString(),
  });
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get("stripe-signature");
  if (!secret || !sig) return new Response("Not configured", { status: 400 });
  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await req.text(), sig, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object;
      if (s.mode === "subscription" && s.subscription) {
        const id = typeof s.subscription === "string" ? s.subscription : s.subscription.id;
        await sync(await stripe().subscriptions.retrieve(id), s.client_reference_id);
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await sync(event.data.object);
      break;
  }
  return new Response("ok");
}
