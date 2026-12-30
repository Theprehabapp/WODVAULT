"use client";

import { useEffect, useState, useTransition } from "react";
import { filterBoard, type FilteredRow } from "@/app/w/actions";
import { field } from "@/components/ui";

export type BoardRow = FilteredRow;

export interface BoardOption {
  kind: "gym" | "region" | "age";
  value: string;
  n: number;
}

const scales = [
  ["rx", "Rx"],
  ["scaled", "Scaled"],
  ["foundations", "Foundations"],
] as const;

const divisions = [
  ["men", "Men's"],
  ["women", "Women's"],
  ["", "All"],
] as const;

const ageOrder = ["14-15", "16-17", "18-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60-64", "65+"];

const empty = { name: "", age: "", gym: "", region: "" };

export default function Board({
  workout,
  rows,
  options,
  initialDivision,
}: {
  workout: string;
  rows: Record<string, BoardRow[]>;
  options: Record<string, BoardOption[]>;
  initialDivision: "" | "men" | "women";
}) {
  const [scale, setScale] = useState<string>("rx");
  const [division, setDivision] = useState<"" | "men" | "women">(initialDivision);
  const [f, setF] = useState(empty);
  const [found, setFound] = useState<{ key: string; rows: BoardRow[] } | null>(null);
  const [pending, start] = useTransition();
  const filtering = Object.values(f).some((v) => v.trim() !== "");
  const remote = filtering || division !== initialDivision;
  const key = JSON.stringify([scale, division, f]);
  const results = found && found.key === key ? found.rows : null;

  useEffect(() => {
    if (!remote) return;
    let live = true;
    const t = setTimeout(() => {
      start(async () => {
        const r = await filterBoard({ workout, scale: scale as "rx", division, ...f });
        if (live) setFound({ key: JSON.stringify([scale, division, f]), rows: r });
      });
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [workout, scale, division, f, remote]);

  const opts = options[scale] ?? [];
  const pick = (kind: BoardOption["kind"]) => {
    const list = opts.filter((o) => o.kind === kind);
    return kind === "age" ? list.sort((a, b) => ageOrder.indexOf(a.value) - ageOrder.indexOf(b.value)) : list;
  };
  const list = remote ? results ?? [] : rows[scale] ?? [];
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Scale">
        {scales.map(([k, name]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={scale === k}
            onClick={() => {
              setScale(k);
              setF((p) => ({ ...p, age: "", gym: "", region: "" }));
            }}
            className={`rounded-md border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest ${scale === k ? "border-paper bg-paper text-ink" : "border-line text-dim"}`}
          >
            {name}{division === initialDivision && <span className="opacity-60"> {rows[k]?.length ?? 0}</span>}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="tablist" aria-label="Men's or women's">
        {divisions.map(([k, name]) => (
          <button
            key={k || "all"}
            type="button"
            role="tab"
            aria-selected={division === k}
            onClick={() => setDivision(k)}
            className={`rounded-md border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest ${division === k ? "border-paper text-paper" : "border-line text-dim"}`}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <input
          type="search"
          value={f.name}
          onChange={set("name")}
          placeholder="Search a name"
          aria-label="Search a name"
          className={`${field} col-span-2 sm:col-span-4`}
        />
        <Select label="Age group" value={f.age} onChange={set("age")} options={pick("age")} />
        <Select label="Gym" value={f.gym} onChange={set("gym")} options={pick("gym")} />
        <Select label="Region" value={f.region} onChange={set("region")} options={pick("region")} />
        <button
          type="button"
          onClick={() => setF(empty)}
          disabled={!filtering}
          className="rounded-sm border border-line px-3 py-2 text-xs font-semibold uppercase tracking-widest text-dim disabled:opacity-40"
        >
          Clear
        </button>
      </div>
      <p className="mt-2 text-[11px] text-dim">
        Names show as first name and last initial. Ranks are places on the whole board.
        {division === "" ? " All includes scores logged before men's and women's were added." : ""}
      </p>

      {!filtering && list.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Top 3">
          {list.slice(0, 3).map((r, i) => (
            <div key={i} className={`rounded-md border p-3 ${i === 0 ? "border-paper" : "border-line"}`}>
              <p className="font-mono text-[11px] text-dim">{["1st", "2nd", "3rd"][i]}</p>
              <p className="mt-1 font-display text-2xl font-extrabold italic tabular-nums">{r.raw}</p>
              <p className="truncate text-xs text-paper">{r.athlete}{r.is_me ? " (you)" : ""}</p>
              {r.gym && <p className="truncate text-[11px] text-dim">{r.gym}</p>}
            </div>
          ))}
        </div>
      )}

      {remote && (pending || results === null) ? (
        <p className="mt-4 text-sm text-dim">Searching...</p>
      ) : list.length === 0 ? (
        <p className="mt-4 text-sm text-dim">
          {filtering ? "No athletes match. Try fewer filters." : "No scores in this division yet. Log yours and be first."}
        </p>
      ) : (
        <ol className="mt-4 divide-y divide-line border-y border-line">
          {list.map((r, i) => (
            <li key={i} className={`flex items-baseline gap-3 py-2.5 text-sm ${r.is_me ? "text-paper" : "text-dim"}`}>
              <span className="w-8 font-mono tabular-nums">{r.rank}</span>
              <span className="min-w-0 flex-1 truncate">
                <span className={r.is_me ? "font-semibold" : "text-paper"}>{r.athlete}{r.is_me ? " (you)" : ""}</span>
                {(r.gym || r.region || r.age_group || (division === "" && r.division)) && (
                  <span className="ml-2 text-xs">
                    {[division === "" && r.division ? (r.division === "men" ? "Men's" : "Women's") : null, r.gym, r.region, r.age_group].filter(Boolean).join(" · ")}
                  </span>
                )}
              </span>
              <span className="font-mono tabular-nums text-paper">{r.raw}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  options: BoardOption[];
}) {
  return (
    <select value={value} onChange={onChange} aria-label={label} className={field} disabled={options.length === 0 && !value}>
      <option value="">{`All ${label.toLowerCase()}s`.replace("All age groups", "All ages")}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.value} ({o.n})
        </option>
      ))}
    </select>
  );
}
