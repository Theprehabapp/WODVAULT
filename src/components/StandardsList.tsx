"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { matches, terms } from "@/lib/search";

export interface StandardItem { slug: string; name: string; also: string; latest: string; count: number; scaledOnly: boolean }

export default function StandardsList({ items }: { items: StandardItem[] }) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const t = terms(query);
    return t.length ? items.filter((m) => matches(`${m.name} ${m.also}`, t)) : items;
  }, [items, query]);
  return (
    <div className="mt-6">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Wall walk, T2B, thruster..."
        aria-label="Search movements"
        autoComplete="off"
        spellCheck={false}
        className="w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-[15px] text-paper placeholder:text-dim"
      />
      {shown.length === 0 && <p className="py-10 text-center text-dim">No movement by that name. Try a shorter word.</p>}
      <ul className="mt-4 divide-y divide-line border-y border-line empty:hidden">
        {shown.map((m) => (
          <li key={m.slug}>
            <Link href={`/standards/${m.slug}`} className="flex items-baseline justify-between gap-3 py-3 hover:bg-surface">
              <span className="text-[15px] font-semibold text-paper">{m.name}{m.scaledOnly && <span className="ml-2 text-xs font-normal text-dim">Scaled</span>}</span>
              <span className="shrink-0 font-mono text-[11px] text-dim">{m.count} {m.count === 1 ? "workout" : "workouts"} · last {m.latest}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
