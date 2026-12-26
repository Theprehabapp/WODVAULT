import data from "../../content/workouts.json";

export interface Workout {
  c: string; // designation, e.g. "24.1"
  n: string; // short title
  y: number; // year
  t: string[]; // movement tags
  r: string; // designation this repeats, if any
  b: string; // full description
  k: string; // open doubt to check, if any
}

export const workouts: Workout[] = data as Workout[];

export const TAGS = [
  "MUSCLE UP", "HSPU", "HS WALK", "WALL WALK", "SNATCH", "CLEAN", "THRUSTER",
  "DEADLIFT", "SQUAT", "OHS", "PUSH PRESS", "G2OH", "MAX LIFT", "DUMBBELL",
  "PULL UP", "T2B", "DU", "BURPEE", "BOX", "LUNGE", "WALL BALL", "ROW", "RUN", "PISTOL",
];

export function capMinutes(body: string): number {
  // Staged and every-x-minutes workouts have cutoffs, not one cap, so there is no single number to show.
  if (isStaged(body)) return 0;
  const m = body.match(/(\d+)\s*Minute/i);
  return m ? parseInt(m[1], 10) : 0;
}

export function isStaged(body: string): boolean {
  return /^(Every \d+ Minutes|Staged|Starting \d+ Minute|\d+ Minute starting clock)/i.test(body);
}
