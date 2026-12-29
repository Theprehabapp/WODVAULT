"use client";

import { useActionState } from "react";
import { signup, type FormState } from "@/app/auth/actions";
import { field, label, primaryBtn } from "./ui";
import CodeForm from "./CodeForm";

export default function SignupForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signup, undefined);

  if (state?.sent) return <CodeForm email={state.sent} />;

  return (
    <form action={action} className="mt-6 grid gap-4">
      <Row id="full_name" text="Name"><input id="full_name" name="full_name" autoComplete="name" required className={field} /></Row>
      <Row id="email" text="Email"><input id="email" name="email" type="email" autoComplete="email" required className={field} /></Row>
      <Row id="date_of_birth" text="Date of birth"><input id="date_of_birth" name="date_of_birth" type="date" required className={field} /></Row>
      <div className="grid grid-cols-2 gap-3">
        <Row id="country" text="Country"><input id="country" name="country" autoComplete="country-name" required className={field} /></Row>
        <Row id="region" text="State or region"><input id="region" name="region" autoComplete="address-level1" required className={field} /></Row>
      </div>
      <Row id="division" text="Leaderboard division">
        <select id="division" name="division" required defaultValue="" className={field}>
          <option value="" disabled>Choose</option>
          <option value="men">Men&apos;s</option>
          <option value="women">Women&apos;s</option>
        </select>
      </Row>
      <Row id="gym" text="Gym (optional)"><input id="gym" name="gym" className={field} /></Row>
      <div className="grid grid-cols-2 gap-3">
        <Row id="role" text="I'm a">
          <select id="role" name="role" required defaultValue="" className={field}>
            <option value="" disabled>Choose</option>
            <option value="athlete">Athlete</option>
            <option value="coach">Coach</option>
          </select>
        </Row>
        <Row id="experience" text="Training for">
          <select id="experience" name="experience" required defaultValue="" className={field}>
            <option value="" disabled>Choose</option>
            <option value="under_1y">Under 1 year</option>
            <option value="1_3y">1-3 years</option>
            <option value="3_5y">3-5 years</option>
            <option value="5y_plus">5+ years</option>
          </select>
        </Row>
      </div>
      <Row id="goal" text="Main goal (optional)">
        <input id="goal" name="goal" placeholder="e.g. first bar muscle up, beat my 25.2 score" className={field} />
      </Row>
      <label className="flex items-start gap-2.5 text-sm text-dim">
        <input type="checkbox" name="marketing_consent" className="mt-1" />
        Send me occasional emails about new features and workouts. You can unsubscribe any time.
      </label>
      {state?.error && <p role="alert" className="text-sm text-warn">{state.error}</p>}
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? "Sending..." : "Create my account"}
      </button>
    </form>
  );
}

function Row({ id, text, children }: { id: string; text: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={label}>{text}</label>
      {children}
    </div>
  );
}
