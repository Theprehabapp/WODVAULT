"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/profile";

export type FormState = { error?: string; sent?: string } | undefined;

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

const Signup = z.object({
  full_name: z.string().trim().min(2, "Enter your name"),
  email: z.email("Enter a valid email"),
  date_of_birth: z.iso.date("Enter your date of birth"),
  country: z.string().trim().min(2, "Enter your country"),
  region: z.string().trim().min(2, "Enter your state or region"),
  gym: z.string().trim().max(120).optional().default(""),
  role: z.enum(["athlete", "coach"], "Pick athlete or coach"),
  division: z.enum(["men", "women"], "Pick the division you compete in"),
  experience: z.enum(["under_1y", "1_3y", "3_5y", "5y_plus"], "Pick your experience"),
  goal: z.string().trim().max(300).optional().default(""),
  marketing_consent: z.boolean(),
});

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const parsed = Signup.safeParse({
    ...Object.fromEntries(form),
    marketing_consent: form.get("marketing_consent") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form" };
  const { email, ...details } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${await origin()}/auth/callback`, data: details, shouldCreateUser: true },
  });
  if (error) return { error: "Couldn't send the sign-in email. Try again in a minute." };
  return { sent: email };
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = z.email().safeParse(form.get("email"));
  if (!email.success) return { error: "Enter a valid email" };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data,
    options: { emailRedirectTo: `${await origin()}/auth/callback`, shouldCreateUser: false },
  });
  if (error) return { error: "No account with that email, or the email couldn't be sent. Sign up first." };
  return { sent: email.data };
}

const Code = z.object({
  email: z.email("Enter a valid email"),
  token: z.string().trim().regex(/^\d{6,10}$/, "Enter the code from the email"),
});

// The code in the email works in any browser, so sign-ups that start inside
// an app's built-in browser (Instagram, Facebook) can still finish.
export async function verifyCode(_: FormState, form: FormData): Promise<FormState> {
  const parsed = Code.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the code", sent: String(form.get("email") ?? "") };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ email: parsed.data.email, token: parsed.data.token, type: "email" });
  if (error || !data.user) return { error: "That code didn't work. Check it, or ask for a new one.", sent: parsed.data.email };
  await ensureProfile(supabase, data.user);
  redirect("/account");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
