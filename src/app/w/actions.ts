"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { parseScore, type ScoreType } from "@/lib/score";

export interface ScoreState {
  error?: string;
  ok?: string;
}

const Input = z.object({
  workout: z.string().min(1).max(10),
  scale: z.enum(["rx", "scaled", "foundations"]),
  division: z.enum(["men", "women"], "Pick men's or women's"),
  score: z.string().trim().min(1, "Enter your score").max(20),
  tiebreak: z.string().trim().max(10).optional(),
  done_on: z.iso.date(),
  notes: z.string().trim().max(500).optional(),
});

function seconds(s: string): number | null {
  const m = s.match(/^(\d{1,3}):([0-5]\d)$/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export async function logScore(_: ScoreState, form: FormData): Promise<ScoreState> {
  const parsed = Input.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your score" };
  const v = parsed.data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to log scores" };
  const { data: paid } = await supabase.rpc("has_paid_access", { uid: user.id });
  if (!paid) return { error: "Score logging is part of the paid plan" };

  const { data: w } = await supabase
    .from("workouts")
    .select("score_type, time_cap_seconds")
    .eq("id", v.workout)
    .maybeSingle();
  if (!w) return { error: "Unknown workout" };

  let comparable: number;
  try {
    comparable = parseScore(v.score, { scoreType: w.score_type as ScoreType, timeCapSeconds: w.time_cap_seconds }).comparable;
  } catch (e) {
    return { error: (e as Error).message };
  }
  const tb = v.tiebreak ? seconds(v.tiebreak) : null;
  if (v.tiebreak && tb === null) return { error: "Enter the tiebreak as a time, e.g. 6:12" };
  if (new Date(v.done_on) > new Date(Date.now() + 86_400_000)) return { error: "That date is in the future" };

  const { error } = await supabase.from("scores").insert({
    user_id: user.id,
    workout_id: v.workout,
    scale: v.scale,
    division: v.division,
    raw: v.score,
    comparable,
    tiebreak_seconds: tb,
    done_on: v.done_on,
    notes: v.notes || null,
  });
  if (error) return { error: "Couldn't save that score. Try again." };
  refresh();
  return { ok: "Saved" };
}

export async function deleteScore(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const supabase = await createClient();
  await supabase.from("scores").delete().eq("id", id.data); // RLS limits this to the athlete's own rows
  refresh();
}

const BoardQuery = z.object({
  workout: z.string().min(1).max(10),
  scale: z.enum(["rx", "scaled", "foundations"]),
  name: z.string().trim().max(40).default(""),
  age: z.string().trim().max(10).default(""),
  gym: z.string().trim().max(120).default(""),
  region: z.string().trim().max(120).default(""),
  division: z.enum(["", "men", "women"]).default(""),
});

export interface FilteredRow {
  rank: number;
  athlete: string;
  gym: string | null;
  region: string | null;
  age_group: string | null;
  division: "men" | "women" | null;
  raw: string;
  is_me: boolean;
}

// Leaderboard with filters. Access is checked in the database function (paid members only).
export async function filterBoard(input: z.input<typeof BoardQuery>): Promise<FilteredRow[]> {
  const q = BoardQuery.safeParse(input);
  if (!q.success) return [];
  const supabase = await createClient();
  const { data } = await supabase.rpc("leaderboard_filtered", {
    p_workout: q.data.workout,
    p_scale: q.data.scale,
    p_name: q.data.name,
    p_age: q.data.age,
    p_gym: q.data.gym,
    p_region: q.data.region,
    p_limit: 200,
    p_division: q.data.division,
  });
  return (data ?? []) as FilteredRow[];
}
