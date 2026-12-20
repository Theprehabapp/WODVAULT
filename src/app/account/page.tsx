import Link from "next/link";
import Logo from "@/components/Logo";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";
import { display, ghostBtn, kicker, primaryBtn } from "@/components/ui";
import { billingReady } from "@/lib/stripe/server";
import { openPortal, startCheckout } from "@/app/billing/actions";
import { getViewer } from "@/lib/access";
import { badges, type ScoreRow } from "@/lib/badges";

export const metadata = { title: "Your account - WODVAULT" };

async function AccountBody() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name, gym, region, country").eq("id", user.id).maybeSingle();
  return (
    <>
      <h1 className={`mt-2 text-4xl ${display}`}>{profile?.full_name ?? user.email}</h1>
      <p className="mt-2 text-dim">{[profile?.gym, profile?.region, profile?.country].filter(Boolean).join(" · ")}</p>
      <Plan />
      <Progress userId={user.id} />
      <div className="mt-8 flex gap-3">
        <Link href="/#archive" className={ghostBtn}>Workouts</Link>
        <form action={logout}><button type="submit" className={ghostBtn}>Sign out</button></form>
      </div>
    </>
  );
}

async function Plan() {
  const v = await getViewer();
  if (!v) return null;
  const active = v.status === "active" && v.paid;
  const text = active
    ? "Paid plan"
    : v.trialDaysLeft !== null
      ? `Free trial: ${v.trialDaysLeft} ${v.trialDaysLeft === 1 ? "day" : "days"} left`
      : "Free plan: search every workout";
  const ready = billingReady();
  return (
    <div className="mt-6 rounded-md border border-line px-4 py-3">
      <p className="text-sm text-paper">{text}</p>
      {ready && active && (
        <form action={openPortal} className="mt-3">
          <button type="submit" className={ghostBtn}>Manage billing</button>
        </form>
      )}
      {ready && !active && (
        <div className="mt-3 flex flex-wrap gap-2">
          <form action={startCheckout}>
            <input type="hidden" name="plan" value="monthly" />
            <button type="submit" className={primaryBtn}>{process.env.STRIPE_LABEL_MONTHLY ?? "Monthly"}</button>
          </form>
          <form action={startCheckout}>
            <input type="hidden" name="plan" value="yearly" />
            <button type="submit" className={ghostBtn}>{process.env.STRIPE_LABEL_YEARLY ?? "Yearly"}</button>
          </form>
        </div>
      )}
    </div>
  );
}

async function Progress({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("scores")
    .select("workout_id, scale, raw, comparable, done_on, created_at")
    .eq("user_id", userId)
    .order("done_on", { ascending: false });
  const scores = (data ?? []).map((s) => ({ ...s, comparable: Number(s.comparable) })) as (ScoreRow & { raw: string })[];
  const list = badges(scores);
  return (
    <>
      <p className={`mt-10 ${kicker}`}>Badges</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {list.map((b) => (
          <li key={b.name} className={`rounded-md border p-3 ${b.earned ? "border-paper" : "border-line opacity-50"}`}>
            <p className={`text-base ${display}`}>{b.name}</p>
            <p className="text-xs text-dim">{b.detail}</p>
          </li>
        ))}
      </ul>
      <p className={`mt-10 ${kicker}`}>Recent scores</p>
      {scores.length ? (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {scores.slice(0, 10).map((s, i) => (
            <li key={i} className="flex gap-3 py-2 text-sm">
              <Link href={`/w/${s.workout_id}`} className="w-14 font-semibold text-paper underline">{s.workout_id}</Link>
              <span className="flex-1 text-paper">{s.raw}</span>
              <span className="text-xs uppercase text-dim">{s.scale}</span>
              <span className="font-mono text-xs text-dim">{s.done_on}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-dim">No scores yet. Open a workout and log one.</p>
      )}
    </>
  );
}

export default function Account() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <Link href="/" aria-label="WODVAULT home"><Logo size={22} /></Link>
      <p className={`mt-8 ${kicker}`}>Your account</p>
      <Suspense fallback={<p className="mt-4 text-dim">Loading...</p>}>
        <AccountBody />
      </Suspense>
    </main>
  );
}
