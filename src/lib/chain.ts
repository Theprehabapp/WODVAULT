import { workouts } from "@/lib/workouts";

// A workout and every repeat of it, in any direction (e.g. 11.6, 12.5, 18.5).
export function repeatChain(id: string): string[] {
  const seen = new Set<string>([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const w of workouts) {
      const linked = (w.r && seen.has(w.r)) || (seen.has(w.c) && w.r);
      if (!linked) continue;
      for (const x of [w.c, w.r]) {
        if (x && !seen.has(x)) {
          seen.add(x);
          grew = true;
        }
      }
    }
  }
  return [...seen];
}

export function yearOf(id: string): number | null {
  return workouts.find((w) => w.c === id)?.y ?? null;
}
