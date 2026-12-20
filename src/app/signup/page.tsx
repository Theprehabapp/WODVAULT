import Link from "next/link";
import SignupForm from "@/components/SignupForm";
import { display, kicker } from "@/components/ui";

export const metadata = { title: "Create your account - WODVAULT" };

export default function Signup() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <Link href="/" className="font-display text-2xl font-extrabold italic tracking-tight">WODVAULT</Link>
      <p className={`mt-8 ${kicker}`}>Create your account</p>
      <h1 className={`mt-2 text-4xl ${display}`}>Start tracking</h1>
      <p className="mt-3 text-dim">
        No password. We email you a link to sign in. Your details help us show you where you stack up against athletes
        like you.
      </p>
      <SignupForm />
      <p className="mt-6 text-sm text-dim">
        Already have an account? <Link href="/login" className="text-paper underline">Sign in</Link>
      </p>
    </main>
  );
}
