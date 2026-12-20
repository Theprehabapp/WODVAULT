import { workouts } from "@/lib/workouts";
import { repeatChain } from "@/lib/chain";

export interface ScoreRow {
  workout_id: string;
  scale: string;
  comparable: number;
  done_on: string;
  created_at: string;
}

export interface Badge {
  name: string;
  detail: string;
  earned: boolean;
}

const seasons = workouts.reduce<Record<number, string[]>>((acc, w) => {
  (acc[w.y] ??= []).push(w.c);
  return acc;
}, {});

// Light gamification, worked out from the athlete's own scores.
export function badges(scores: ScoreRow[]): Badge[] {
  const done = new Set(scores.map((s) => s.workout_id));
  const fullSeason = Object.entries(seasons).find(([, ids]) => ids.every((id) => done.has(id)));
  const chainsHit = new Set([...done].map((id) => repeatChain(id).sort().join()).filter((k) => k.includes(",")));
  const repeatDone = [...chainsHit].some((k) => k.split(",").filter((id) => done.has(id)).length > 1);

  // Beat it: a later score on the same workout or a repeat beats an earlier one on the same scale.
  const ordered = [...scores].sort((a, b) => a.done_on.localeCompare(b.done_on) || a.created_at.localeCompare(b.created_at));
  const bestSoFar = new Map<string, number>();
  let beat = false;
  for (const s of ordered) {
    const key = `${repeatChain(s.workout_id).sort().join()}|${s.scale}`;
    const prev = bestSoFar.get(key);
    if (prev !== undefined && s.comparable > prev) beat = true;
    bestSoFar.set(key, Math.max(prev ?? -Infinity, s.comparable));
  }

  return [
    { name: "On the board", detail: "Log your first score", earned: done.size >= 1 },
    { name: "Five down", detail: "Log 5 different workouts", earned: done.size >= 5 },
    { name: "Twenty down", detail: "Log 20 different workouts", earned: done.size >= 20 },
    { name: "Beat it", detail: "Beat one of your own scores", earned: beat },
    { name: "Then and now", detail: "Log a workout and one of its repeats", earned: repeatDone },
    { name: "Full season", detail: fullSeason ? `Every workout from ${fullSeason[0]}` : "Log every workout from one year", earned: !!fullSeason },
  ];
}
