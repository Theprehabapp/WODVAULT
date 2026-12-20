// Turns what an athlete types into one number that sorts the right way.
// Bigger is always better for `comparable`, whatever the workout format.

export type ScoreType = "reps" | "time" | "load" | "rounds_reps";

export interface WorkoutScoring {
  scoreType: ScoreType;
  timeCapSeconds?: number | null;
  repsPerRound?: number; // needed for rounds_reps
  totalReps?: number; // needed for capped for-time scores
}

export interface ParsedScore {
  raw: string;
  comparable: number;
}

const BIG = 1_000_000;

function parseTime(s: string): number | null {
  const m = s.trim().match(/^(\d{1,3}):([0-5]\d)$/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function parseScore(input: string, w: WorkoutScoring): ParsedScore {
  const raw = input.trim();
  switch (w.scoreType) {
    case "reps":
    case "load": {
      const n = Number(raw.replace(/[^\d.]/g, ""));
      if (!raw || Number.isNaN(n)) throw new Error("Enter a number");
      return { raw, comparable: n };
    }
    case "rounds_reps": {
      const m = raw.match(/^(\d+)\s*\+\s*(\d+)$/) ?? raw.match(/^(\d+)$/);
      if (!m || !w.repsPerRound) throw new Error("Enter rounds + reps, e.g. 4+15");
      return { raw, comparable: Number(m[1]) * w.repsPerRound + Number(m[2] ?? 0) };
    }
    case "time": {
      const t = parseTime(raw);
      if (t !== null) {
        if (w.timeCapSeconds && t > w.timeCapSeconds) {
          throw new Error(`That's over the ${fmtTime(w.timeCapSeconds)} cap. If you were capped, enter your total reps.`);
        }
        return { raw, comparable: BIG - t }; // finishers rank above every capped score
      }
      const reps = Number(raw.replace(/[^\d]/g, ""));
      if (!raw || Number.isNaN(reps)) throw new Error("Enter a time like 12:41, or reps if capped");
      if (w.totalReps && reps >= w.totalReps) throw new Error("That rep count finishes the workout; enter your time");
      return { raw, comparable: reps }; // capped: ranked by reps done
    }
  }
}

export function fmtTime(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export function best(scores: { comparable: number }[]): number | null {
  return scores.length ? Math.max(...scores.map((s) => s.comparable)) : null;
}
