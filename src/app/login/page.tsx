import Link from "next/link";
import Logo from "@/components/Logo";
import LoginForm from "@/components/LoginForm";
import { display, kicker } from "@/components/ui";

export const metadata = { title: "Sign in - WODVAULT" };

export default function Login() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <Link href="/" aria-label="WODVAULT home"><Logo size={22} /></Link>
      <p className={`mt-8 ${kicker}`}>Sign in</p>
      <h1 className={`mt-2 text-4xl ${display}`}>Welcome back</h1>
      <LoginForm />
      <p className="mt-6 text-sm text-dim">
        New here? <Link href="/signup" className="text-paper underline">Create an account</Link>
      </p>
    </main>
  );
}
