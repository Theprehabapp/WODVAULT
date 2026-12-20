"use client";

import { useActionState } from "react";
import { logScore, type ScoreState } from "@/app/w/actions";
import { field, label, primaryBtn } from "@/components/ui";

const hints: Record<string, string> = {
  time: "Time like 12:41, or total reps if you were capped",
  reps: "Total reps",
  load: "Load in kg",
  rounds_reps: "Rounds + reps, e.g. 4+15",
};

export default function ScoreForm({ workout, scoreType, tiebreak, today }: { workout: string; scoreType: string; tiebreak: boolean; today: string }) {
  const [state, action, pending] = useActionState<ScoreState, FormData>(logScore, {});
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="workout" value={workout} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="score">Score</label>
          <input id="score" name="score" required className={field} placeholder={hints[scoreType] ?? "Score"} autoComplete="off" />
        </div>
        <div>
          <label className={label} htmlFor="scale">Division</label>
          <select id="scale" name="scale" className={field} defaultValue="rx">
            <option value="rx">Rx</option>
            <option value="scaled">Scaled</option>
            <option value="foundations">Foundations</option>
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
      <p className="text-xs text-dim">{hints[scoreType]}</p>
      {state.error && <p className="text-sm text-warn" role="alert">{state.error}</p>}
      {state.ok && <p className="text-sm text-paper" role="status">{state.ok}</p>}
      <button type="submit" disabled={pending} className={primaryBtn}>{pending ? "Saving..." : "Log score"}</button>
    </form>
  );
}
