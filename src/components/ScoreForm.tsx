"use client";

import { useActionState } from "react";
import { logScore, type ScoreState } from "@/app/w/actions";
import { field, label, primaryBtn } from "@/components/ui";
import { fmtTime } from "@/lib/score";

function hintsFor(scoreType: string, cap: number | null) {
  if (scoreType === "time") {
    const ex = fmtTime(Math.round(((cap ?? 800) * 0.75) / 60) * 60);
    return {
      placeholder: `e.g. ${ex}`,
      hint: cap ? `Your time, under the ${fmtTime(cap)} cap. Capped? Enter your total reps.` : "Your time, e.g. 10:30.",
    };
  }
  if (scoreType === "load") return { placeholder: "e.g. 100", hint: "Your best lift in kg." };
  if (scoreType === "rounds_reps") return { placeholder: "e.g. 4+15", hint: "Rounds + reps." };
  return { placeholder: "e.g. 150", hint: "Your total reps." };
}

export default function ScoreForm({ workout, scoreType, capSeconds, tiebreak, today, division }: { workout: string; scoreType: string; capSeconds: number | null; tiebreak: boolean; today: string; division: "men" | "women" | null }) {
  const h = hintsFor(scoreType, capSeconds);
  const [state, action, pending] = useActionState<ScoreState, FormData>(logScore, {});
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="workout" value={workout} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="score">Score</label>
          <input id="score" name="score" required className={field} placeholder={h.placeholder} autoComplete="off" />
        </div>
        <div>
          <label className={label} htmlFor="scale">Scale</label>
          <select id="scale" name="scale" className={field} defaultValue="rx">
            <option value="rx">Rx</option>
            <option value="scaled">Scaled</option>
            <option value="foundations">Foundations</option>
          </select>
        </div>
        <div>
          <label className={label} htmlFor="division">Division</label>
          <select id="division" name="division" required className={field} defaultValue={division ?? ""}>
            <option value="" disabled>Choose</option>
            <option value="men">Men&apos;s</option>
            <option value="women">Women&apos;s</option>
          </select>
        </div>
        <div>
          <label className={label} htmlFor="done_on">Date</label>
          <input id="done_on" name="done_on" type="date" required defaultValue={today} max={today} className={field} />
        </div>
        {tiebreak && (
          <div>
            <label className={label} htmlFor="tiebreak">Tiebreak</label>
            <input id="tiebreak" name="tiebreak" className={field} placeholder="e.g. 6:12" autoComplete="off" />
          </div>
        )}
      </div>
      <div>
        <label className={label} htmlFor="notes">Notes</label>
        <input id="notes" name="notes" className={field} placeholder="Optional, e.g. singles on the cleans" maxLength={500} />
      </div>
      <p className="text-xs text-dim">{h.hint}</p>
      {state.error && <p className="text-sm text-warn" role="alert">{state.error}</p>}
      {state.ok && <p className="text-sm text-paper" role="status">{state.ok}</p>}
      <button type="submit" disabled={pending} className={primaryBtn}>{pending ? "Saving..." : "Log score"}</button>
    </form>
  );
}
