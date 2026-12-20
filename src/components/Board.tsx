"use client";

import { useState } from "react";

export interface BoardRow {
  rank: number;
  athlete: string;
  gym: string | null;
  region: string | null;
  raw: string;
  is_me: boolean;
}

const scales = [
  ["rx", "Rx"],
  ["scaled", "Scaled"],
  ["foundations", "Foundations"],
] as const;

export default function Board({ rows }: { rows: Record<string, BoardRow[]> }) {
  const [scale, setScale] = useState<string>("rx");
  const list = rows[scale] ?? [];
  return (
    <div>
      <div className="flex gap-2" role="tablist" aria-label="Division">
        {scales.map(([k, name]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={scale === k}
            onClick={() => setScale(k)}
            className={`rounded-md border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest ${scale === k ? "border-paper bg-paper text-ink" : "border-line text-dim"}`}
          >
            {name} <span className="opacity-60">{rows[k]?.length ?? 0}</span>
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="mt-4 text-sm text-dim">No scores in this division yet. Log yours and be first.</p>
      ) : (
        <ol className="mt-4 divide-y divide-line border-y border-line">
          {list.map((r, i) => (
            <li key={i} className={`flex items-baseline gap-3 py-2.5 text-sm ${r.is_me ? "text-paper" : "text-dim"}`}>
              <span className="w-8 font-mono tabular-nums">{r.rank}</span>
              <span className="min-w-0 flex-1 truncate">
                <span className={r.is_me ? "font-semibold" : "text-paper"}>{r.athlete}{r.is_me ? " (you)" : ""}</span>
                {(r.gym || r.region) && <span className="ml-2 text-xs">{[r.gym, r.region].filter(Boolean).join(" · ")}</span>}
              </span>
              <span className="font-mono tabular-nums text-paper">{r.raw}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
