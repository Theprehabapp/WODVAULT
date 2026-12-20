"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/app/auth/actions";
import { field, label, primaryBtn } from "./ui";

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, undefined);
  if (state?.sent)
    return <p className="mt-6 rounded-md border border-line bg-surface p-4">Check <strong>{state.sent}</strong> for your sign-in link.</p>;
  return (
    <form action={action} className="mt-6 grid gap-4">
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={field} />
      </div>
      {state?.error && <p role="alert" className="text-sm text-warn">{state.error}</p>}
      <button type="submit" disabled={pending} className={primaryBtn}>{pending ? "Sending link..." : "Email me a sign-in link"}</button>
    </form>
  );
}
