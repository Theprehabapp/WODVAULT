import Link from "next/link";
import type { KitRow, Rule, WorkoutInfo } from "@/lib/standards";
import { Fold, FoldGroup } from "@/components/Fold";
import { kicker } from "@/components/ui";

// Clock, score and tiebreak at a glance.
export function KeyFacts({ info, scaled = false }: { info: WorkoutInfo; scaled?: boolean }) {
  const version = scaled ? info.scaled : null;
  const { clock, score, tiebreak } = (version ?? info).facts;
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line">
      <Fact name="Clock" value={clock} />
      <Fact name="Score" value={score} />
      <Fact name="Tiebreak" value={tiebreak ?? "Not confirmed yet. Check the official scorecard."} wide />
    </dl>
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

function Kit({ rows, title }: { rows: KitRow[]; title: string }) {
  return (
    <table className="w-full table-fixed border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-line font-mono text-[10px] uppercase tracking-widest text-dim">
          <th scope="col" className="py-1.5 pr-2 font-normal">{title}</th>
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

// Loads, standards and setup for one workout, each in its own drop-down.
// Scaled puts what differs from Rx first, then the Rx rules that still apply.
export function Details({ info, scaled = false, title }: { info: WorkoutInfo; scaled?: boolean; title?: string }) {
  const version = scaled ? info.scaled : null;
  const { facts: { kit }, setup } = version ?? info;
  const ruleCount = version ? version.rules.length + version.same.length : info.rules.length;
  return (
    <FoldGroup title={title}>
      {kit.length > 0 && <Fold title="Weights and equipment"><Kit rows={kit} title={version ? "Scaled" : "Rx"} /></Fold>}
      {(ruleCount > 0 || version) && (
        <Fold title="Movement standards" hint={ruleCount || undefined}>
          <div className="grid gap-6">
            {version ? (
              <>
                {version.rules.length > 0
                  ? <RuleList title="Different in Scaled" rules={version.rules} />
                  : <p className="text-[15px]">{kit.length ? "Only the load changes in Scaled. The movement standards are the same as Rx." : "Scaled is the same as Rx here."}</p>}
                <RuleList title="Same as Rx" rules={version.same} />
              </>
            ) : <RuleList rules={info.rules} />}
            <Footnote>{version ? `Scaled, ages ${version.ages}.` : "Rx only."}</Footnote>
          </div>
        </Fold>
      )}
      {setup.length > 0 && (
        <Fold title="Setup and format">
          <ul className="grid gap-2 text-[15px] leading-relaxed">
            {setup.map((s) => <li key={s} className="border-l-2 border-line-2 pl-3">{s}</li>)}
          </ul>
        </Fold>
      )}
    </FoldGroup>
  );
}

function RuleList({ title, rules }: { title?: string; rules: Rule[] }) {
  if (!rules.length) return null;
  return (
    <div>
      {title && <p className={`mb-3 ${kicker}`}>{title}</p>}
      <dl className="grid gap-3">
        {rules.map((r) => (
          <div key={r.name} className="border-l-2 border-line-2 pl-3">
            <dt>
              <Link href={`/standards/${r.slug}`} className="text-sm font-semibold text-paper underline decoration-line-2 underline-offset-4 hover:decoration-paper">{r.name}</Link>
            </dt>
            <dd className="mt-0.5 text-[15px] leading-relaxed">{r.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Footnote({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-dim">{children} A summary: the official standards for that year are the final word.</p>;
}
