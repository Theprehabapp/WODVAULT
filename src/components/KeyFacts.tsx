import Link from "next/link";
import type { KitRow, WorkoutInfo } from "@/lib/standards";
import { kicker } from "@/components/ui";

// Clock, score, tiebreak and loads at a glance.
export function KeyFacts({ info }: { info: WorkoutInfo }) {
  const { clock, score, tiebreak, kit } = info.facts;
  return (
    <div>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line">
        <Fact name="Clock" value={clock} />
        <Fact name="Score" value={score} />
        <Fact name="Tiebreak" value={tiebreak ?? "Not confirmed yet. Check the official scorecard."} wide />
      </dl>
      {kit.length > 0 && <Kit rows={kit} />}
    </div>
  );
}

function Fact({ name, value, wide }: { name: string; value: string; wide?: boolean }) {
  return (
    <div className={`bg-ink px-3 py-2 ${wide ? "col-span-2" : ""}`}>
      <dt className="font-mono text-[10px] uppercase tracking-widest text-dim">{name}</dt>
      <dd className="text-sm leading-snug text-paper">{value}</dd>
    </div>
  );
}

function Kit({ rows }: { rows: KitRow[] }) {
  return (
    <table className="mt-3 w-full table-fixed border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-line font-mono text-[10px] uppercase tracking-widest text-dim">
          <th scope="col" className="py-1.5 pr-2 font-normal">Rx</th>
          <th scope="col" className="py-1.5 pr-2 font-normal">Men</th>
          <th scope="col" className="py-1.5 font-normal">Women</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className="border-b border-line align-top">
            <th scope="row" className="py-1.5 pr-2 font-normal text-dim">{r.name}</th>
            <td className="py-1.5 pr-2">{r.men.map((l) => <span key={l} className="block">{l}</span>)}</td>
            <td className="py-1.5">{r.women.map((l) => <span key={l} className="block">{l}</span>)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// The standards for one workout, split by movement. Each name links to that movement across every year.
export function Rules({ info }: { info: WorkoutInfo }) {
  return (
    <div>
      {info.rules.length > 0 && (
        <>
          <p className={kicker}>Movement standards</p>
          <dl className="mt-3 grid gap-3">
            {info.rules.map((r) => (
              <div key={r.name} className="border-l-2 border-line-2 pl-3">
                <dt>
                  <Link href={`/standards/${r.slug}`} className="text-sm font-semibold text-paper underline decoration-line-2 underline-offset-4 hover:decoration-paper">{r.name}</Link>
                </dt>
                <dd className="mt-0.5 text-[15px] leading-relaxed">{r.text}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {info.setup.length > 0 && (
        <>
          <p className={`${info.rules.length ? "mt-6" : ""} ${kicker}`}>Setup and format</p>
          <ul className="mt-3 grid gap-2 text-[15px] leading-relaxed">
            {info.setup.map((s) => <li key={s} className="border-l-2 border-line-2 pl-3">{s}</li>)}
          </ul>
        </>
      )}
      <p className="mt-3 text-xs text-dim">Rx only. A summary: the official standards for that year are the final word.</p>
    </div>
  );
}
