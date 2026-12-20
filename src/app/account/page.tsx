import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";
import { display, ghostBtn, kicker } from "@/components/ui";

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
      <div className="mt-8 flex gap-3">
        <Link href="/#archive" className={ghostBtn}>Workouts</Link>
        <form action={logout}><button type="submit" className={ghostBtn}>Sign out</button></form>
      </div>
    </>
  );
}

export default function Account() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <Link href="/" className="font-display text-2xl font-extrabold italic tracking-tight">WODVAULT</Link>
      <p className={`mt-8 ${kicker}`}>Your account</p>
      <Suspense fallback={<p className="mt-4 text-dim">Loading...</p>}>
        <AccountBody />
      </Suspense>
    </main>
  );
}
