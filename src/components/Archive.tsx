"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { TAGS, capMinutes, isStaged, type Workout } from "@/lib/workouts";
import { matches, terms } from "@/lib/search";
import type { WorkoutInfo } from "@/lib/standards";
import { Details, KeyFacts } from "@/components/KeyFacts";
import { ScaleSwitch, useScaled } from "@/components/ScaleSwitch";

export interface MovementLink { slug: string; name: string; also: string }

export default function Archive({ workouts, info, movements }: { workouts: Workout[]; info: Record<string, WorkoutInfo>; movements: MovementLink[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedLocal, setSaved] = useState<Record<string, true> | null>(null);
  const stored = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem("wv_stars") ?? "{}",
    () => "{}",
  );
  const saved = useMemo<Record<string, true>>(() => {
    if (savedLocal) return savedLocal;
    try { return JSON.parse(stored); } catch { return {}; }
  }, [savedLocal, stored]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [clockFor, setClockFor] = useState<Workout | null>(null);

  const toggleSaved = (c: string) => {
    const next = { ...saved };
    if (next[c]) delete next[c];
    else next[c] = true;
    setSaved(next);
    try { localStorage.setItem("wv_stars", JSON.stringify(next)); } catch {}
  };

  const rows = useMemo(() => {
    const wanted = terms(query);
    return workouts.filter((w) => {
      if (savedOnly && !saved[w.c]) return false;
      if (active.some((t) => !w.t.includes(t))) return false;
      if (wanted.length && !matches(`${w.c} ${w.n} ${w.t.join(" ")} ${w.b} ${info[w.c]?.scaled?.body ?? ""}`, wanted)) return false;
      return true;
    });
  }, [workouts, info, query, active, savedOnly, saved]);

  // Movements whose standard answers this search. Skipped for one letter and for workout numbers.
  const standards = useMemo(() => {
    const wanted = terms(query);
    if (wanted.join("").length < 2 || wanted.some((t) => /^\d/.test(t))) return [];
    return movements.filter((m) => matches(`${m.name} ${m.also}`, wanted)).slice(0, 4);
  }, [movements, query]);


  return (
    <section id="archive" aria-label="Workout archive">
      <div className="sticky top-0 z-30 border-b border-line bg-ink">
        <div className="mx-auto max-w-3xl px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 19.3, muscle up, thruster..."
              aria-label="Search workouts"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 rounded-md border border-line bg-surface-2 px-3 py-2 text-[15px] text-paper placeholder:text-dim"
            />
            <span className="whitespace-nowrap font-mono text-xs tabular-nums text-dim">
              {rows.length}/{workouts.length}
            </span>
          </div>
          <div className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
            <Chip on={false} onClick={() => { setActive([]); setSavedOnly(false); }}>Reset</Chip>
            <Chip on={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>Saved</Chip>
            {TAGS.map((t) => (
              <Chip
                key={t}
                on={active.includes(t)}
                onClick={() => setActive(active.includes(t) ? active.filter((a) => a !== t) : [...active, t])}
              >
                {t}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 pb-10">
        {standards.length > 0 && (
          <div className="pt-6">
            <h2 className="font-mono text-xs text-dim">Movement standards</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {standards.map((m) => (
                <li key={m.slug}>
                  <Link href={`/standards/${m.slug}`} className="block rounded-md border border-line-2 px-3 py-2 text-sm font-semibold text-paper hover:border-paper">{m.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {rows.length === 0 && (
          <p className="py-10 text-center text-dim">Nothing matches. Reset a filter and try again.</p>
        )}
        {rows.map((w, i) => {
          const showYear = i === 0 || rows[i - 1].y !== w.y;
          const open = openId === w.c;
          const cap = capMinutes(w.b);
          return (
            <div key={w.c}>
              {showYear && (
                <h2 className="border-b border-line pt-8 pb-1.5 font-mono text-xs text-dim">{w.y}</h2>
              )}
              <div className={`relative border-b border-line ${open ? "bg-surface shadow-[inset_2px_0_0_var(--paper)]" : ""}`}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : w.c)}
                  className="flex w-full items-center gap-3 py-3 pr-11 pl-1 text-left"
                >
                  <span className="min-w-[3em] font-display text-lg font-extrabold italic tracking-tight tabular-nums">{w.c}</span>
                  <span className="min-w-0 flex-1 text-sm leading-snug">
                    {w.n}
                    <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wider text-dim">
                      {cap ? `${cap} min` : isStaged(w.b) ? "staged cutoffs" : "no cap"}
                      {w.r ? " · repeat" : ""}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`${saved[w.c] ? "Unsave" : "Save"} ${w.c}`}
                  onClick={() => toggleSaved(w.c)}
                  className={`absolute top-3.5 right-2 p-1 text-lg leading-none ${saved[w.c] ? "text-paper" : "text-line-2"}`}
                >
                  {saved[w.c] ? "★" : "☆"}
                </button>
                {open && <Panel w={w} info={info[w.c]} onClock={() => setClockFor(w)} />}
              </div>
            </div>
          );
        })}
      </div>

      {clockFor && <Clock w={clockFor} onClose={() => setClockFor(null)} />}
    </section>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-sm border px-2 py-1 font-mono text-[10px] uppercase tracking-widest ${
        on ? "border-paper bg-paper font-semibold text-ink" : "border-line text-dim"
      }`}
    >
      {children}
    </button>
  );
}

function Panel({ w, info, onClock }: { w: Workout; info?: WorkoutInfo; onClock: () => void }) {
  const [copied, setCopied] = useState(false);
  const scaled = useScaled();
  const version = scaled ? info?.scaled : null;
  const body = version?.body ?? w.b;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${w.c}${version ? " Scaled" : ""}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {}
  };
  return (
    <div className="border-t border-line bg-surface-2 p-3.5">
      {info && <div className="mb-2.5"><ScaleSwitch info={info} /></div>}
      <pre className="whitespace-pre-wrap break-words rounded-md border border-line bg-ink p-3 font-mono text-[12.5px] leading-relaxed">{body}</pre>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className="rounded-md border border-line px-3.5 py-2 text-[11px] font-semibold uppercase tracking-widest text-dim hover:text-paper">
          {copied ? "Copied" : "Copy"}
        </button>
        <button type="button" onClick={onClock} className="rounded-md border border-paper bg-paper px-3.5 py-2 text-[11px] font-semibold uppercase tracking-widest text-ink">
          Clock
        </button>
        <Link href={`/w/${w.c}`} className="rounded-md border border-line px-3.5 py-2 text-[11px] font-semibold uppercase tracking-widest text-dim hover:text-paper">
          Coaching, scores and leaderboard
        </Link>
      </div>
      {info && (
        <div className="mt-4 grid gap-5">
          <KeyFacts info={info} scaled={scaled} />
          <Details info={info} scaled={scaled} />
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {w.r && <Tag className="border-line-2 text-paper">Repeat of {w.r}</Tag>}
        {w.k && <Tag className="border-warn text-warn">Check</Tag>}
        {w.t.map((t) => <Tag key={t}>{t}</Tag>)}
      </div>
      {w.k && <p className="mt-2.5 text-[13px] text-warn">{w.k}</p>}
    </div>
  );
}

function Tag({ children, className = "border-line text-dim" }: { children: React.ReactNode; className?: string }) {
  return <span className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest ${className}`}>{children}</span>;
}

function fmt(s: number) {
  const a = Math.abs(s);
  return `${s < 0 ? "-" : ""}${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`;
}

function Clock({ w, onClose }: { w: Workout; onClose: () => void }) {
  const capSecs = capMinutes(w.b) * 60;
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) timer.current = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [running]);

  const shown = capSecs ? capSecs - secs : secs;
  const over = capSecs > 0 && secs >= capSecs;

  return (
    <div role="dialog" aria-modal="true" aria-label={`Clock for ${w.c}`} className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-ink p-6">
      <div className="font-display text-2xl font-extrabold italic tracking-tight">{w.c}</div>
      <div className={`font-mono text-[clamp(56px,22vw,120px)] font-semibold leading-none tabular-nums ${over ? "text-warn" : ""}`}>{fmt(shown)}</div>
      <div className="font-mono text-xs tracking-widest text-dim">
        {capSecs ? `Counting down from ${capSecs / 60} minutes` : isStaged(w.b) ? "Counting up. Follow the cutoffs in the workout." : "Counting up, no cap"}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => setRunning(!running)} className="rounded-md border border-paper bg-paper px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-ink">
          {running ? "Pause" : "Start"}
        </button>
        <button type="button" onClick={() => { setRunning(false); setSecs(0); }} className="rounded-md border border-line px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-dim">Reset</button>
        <button type="button" onClick={onClose} className="rounded-md border border-line px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-dim">Close</button>
      </div>
    </div>
  );
}
