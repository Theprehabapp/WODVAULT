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
  const m =
    body.match(/(\d+)\s*Minute(?:s)?\s*(?:Cap|starting clock|clock)?/i) ??
    body.match(/AMRAP\s*(\d+)/i);
  return m ? parseInt(m[1], 10) : 0;
}
