import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/access";

const primary = "rounded-sm border border-paper bg-paper px-5 py-3 text-sm font-bold text-ink";

export function StartTrialLink() {
  return (
    <a href="/signup" className={primary}>
      Try it free for 7 days
    </a>
  );
}

// Signed-out visitors get the trial button. Members see where they stand instead,
// so nobody is offered a trial they already have.
export async function TrialCta() {
  const viewer = await getViewer();
  if (!viewer) return <StartTrialLink />;
  if (viewer.trialDaysLeft !== null) {
    const d = viewer.trialDaysLeft;
    return (
      <Link href="/account" className={primary}>
        Trial: {d} {d === 1 ? "day" : "days"} left
      </Link>
    );
  }
  if (viewer.paid) {
    return (
      <Link href="/account" className={primary}>
        Your account
      </Link>
    );
  }
  return (
    <Link href="/account" className={primary}>
      Pick a plan
    </Link>
  );
}

// On /signup: anyone already signed in goes to their account rather than starting again.
export async function RedirectIfSignedIn() {
  const viewer = await getViewer();
  if (viewer) redirect("/account");
  return null;
}
