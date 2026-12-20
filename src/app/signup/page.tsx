import Link from "next/link";

export const metadata = { title: "Create your account - WODVAULT" };

export default function Signup() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">Accounts</p>
      <h1 className="mt-3 font-display text-4xl font-extrabold italic uppercase tracking-tight">Opening shortly</h1>
      <p className="mt-3 text-dim">
        Accounts and score tracking are being built now. The full workout archive is free to use in the meantime.
      </p>
      <Link href="/#archive" className="mt-6 self-start rounded-md border border-line px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-dim hover:text-paper">
        Browse workouts
      </Link>
    </main>
  );
}
