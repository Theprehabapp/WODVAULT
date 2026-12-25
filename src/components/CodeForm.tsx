"use client";

import { useActionState } from "react";
import { verifyCode, type FormState } from "@/app/auth/actions";
import { field, label, primaryBtn } from "./ui";

export default function CodeForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(verifyCode, undefined);
  return (
    <div className="mt-6 rounded-md border border-line bg-surface p-4">
      <p>
        We&apos;ve emailed <strong>{email}</strong>. Type the code from the email here, or tap the link in it on this device.
      </p>
      <form action={action} className="mt-4 grid gap-3">
        <input type="hidden" name="email" value={email} />
        <div>
          <label htmlFor="token" className={label}>Code</label>
          <input id="token" name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={10} required className={field} />
        </div>
        {state?.error && <p role="alert" className="text-sm text-warn">{state.error}</p>}
        <button type="submit" disabled={pending} className={primaryBtn}>{pending ? "Checking..." : "Sign in"}</button>
      </form>
    </div>
  );
}
