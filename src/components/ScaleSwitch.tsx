"use client";

import { useSyncExternalStore } from "react";
import type { WorkoutInfo } from "@/lib/standards";
import { Details, KeyFacts } from "@/components/KeyFacts";

// Rx or Scaled is remembered on this device, so someone who trains Scaled only picks it once.
const KEY = "wv_scale";
let picked: string | null = null; // used when the browser blocks storage
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const read = () => { if (picked) return picked; try { return localStorage.getItem(KEY) ?? "rx"; } catch { return "rx"; } };
const pick = (value: "rx" | "scaled") => {
  picked = value;
  try { localStorage.setItem(KEY, value); } catch {}
  listeners.forEach((fn) => fn());
};

export function useScaled() {
  return useSyncExternalStore(subscribe, read, () => "rx") === "scaled";
}

export function ScaleSwitch({ info }: { info: WorkoutInfo }) {
  const scaled = useScaled();
  if (!info.scaled) return scaled ? <p className="text-xs text-dim">Rx shown. The Scaled division started in 2015.</p> : null;
  return (
    <div role="group" aria-label="Rx or Scaled" className="grid grid-cols-2 overflow-hidden rounded-md border border-line-2">
      {(["rx", "scaled"] as const).map((v) => {
        const on = scaled === (v === "scaled");
        return (
          <button
            key={v}
            type="button"
            aria-pressed={on}
            onClick={() => pick(v)}
            className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-widest ${on ? "bg-paper text-ink" : "text-dim hover:text-paper"}`}
          >
            {v === "rx" ? "Rx" : "Scaled"}
          </button>
        );
      })}
    </div>
  );
}

// The workout page: switch, workout and key facts, then the detail in drop-downs.
export default function WorkoutVersion({ body, info }: { body: string; info: WorkoutInfo | null }) {
  const scaled = useScaled();
  return (
    <>
      {info && <div className="mt-6"><ScaleSwitch info={info} /></div>}
      <pre className="mt-3 whitespace-pre-wrap rounded-md border border-line bg-surface p-4 font-sans text-[15px] leading-relaxed text-paper">{(scaled && info?.scaled?.body) || body}</pre>
      {info && (
        <div className="mt-4 grid gap-8">
          <KeyFacts info={info} scaled={scaled} />
          <Details info={info} scaled={scaled} title="The workout" />
        </div>
      )}
    </>
  );
}

// Shows the part that matches the switch. Both parts come ready-made from the server.
export function PickVersion({ rx, scaled }: { rx: React.ReactNode; scaled: React.ReactNode }) {
  return useScaled() ? scaled : rx;
}
