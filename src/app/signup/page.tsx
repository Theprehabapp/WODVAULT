import { Suspense } from "react";
import Link from "next/link";
import { RedirectIfSignedIn } from "@/components/TrialCta";
import Logo from "@/components/Logo";
import SignupForm from "@/components/SignupForm";
import { display, kicker } from "@/components/ui";

export const metadata = { title: "Create your account - WODVAULT" };

export default function Signup() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <Link href="/" aria-label="WODVAULT home"><Logo size={24} /></Link>
      <p className={`mt-8 ${kicker}`}>Create your account</p>
      <h1 className={`mt-2 text-4xl ${display}`}>7 days free</h1>
      <p className="mt-3 text-dim">
        Every workout stays free to search. Your account also unlocks 7 days of the paid plan: coaching cues, tips,
        three strategies per workout, score logging and the leaderboard. No card needed. We email you a link to sign in,
        no password.
      </p>
      <SignupForm />
      <p className="mt-6 text-sm text-dim">
        Already have an account? <Link href="/login" className="text-paper underline">Sign in</Link>
      </p>
    </main>
  );
}
