import Link from "next/link";
import { notFound } from "next/navigation";
import Logo from "@/components/Logo";
import { Fold, FoldGroup } from "@/components/Fold";
import { display, kicker } from "@/components/ui";
import { allStandards, getStandard, type StandardEntry } from "@/lib/standards";

export function generateStaticParams() {
  return allStandards().map((m) => ({ movement: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/standards/[movement]">) {
  const m = getStandard((await params).movement);
  return { title: m ? `${m.name} standards - WODVAULT` : "WODVAULT" };
}

export default async function MovementPage({ params }: PageProps<"/standards/[movement]">) {
  const m = getStandard((await params).movement);
  if (!m) notFound();
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <nav className="flex items-center justify-between">
        <Link href="/" aria-label="WODVAULT home"><Logo size={24} /></Link>
        <Link href="/standards" className="text-xs uppercase tracking-widest text-dim hover:text-paper">All standards</Link>
      </nav>
      <h1 className={`mt-10 text-4xl ${display}`}>{m.name}</h1>
      {m.rx.length > 0 && <Group title={m.scaled.length ? "Rx" : null} entries={m.rx} name={m.name} />}
      {m.scaled.length > 0 && <Group title={m.rx.length ? "Scaled, where it differs" : "Scaled only"} entries={m.scaled} name={m.name} />}
      <p className="mt-6 text-xs text-dim">
        For the main adult divisions, summarised in our words. Shorter wording in an older year doesn&apos;t always mean a looser rule. The official standards for that year are the final word.
      </p>
    </main>
  );
}

function Group({ title, entries, name }: { title: string | null; entries: StandardEntry[]; name: string }) {
  const [latest, ...earlier] = entries;
  return (
    <section className="mt-8">
      {title && <h2 className={`text-xl ${display}`}>{title}</h2>}
      <div className="mt-3 rounded-md border border-paper p-4">
        <p className={kicker}>Most recent, {latest.year}</p>
        <Entry entry={latest} name={name} />
      </div>
      {earlier.length > 0 && (
        <div className="mt-6">
          <FoldGroup>
            <Fold title="Earlier wording" hint={earlier.length}>
              <div className="divide-y divide-line">
                {earlier.map((e) => <div key={e.ids[0]} className="py-3"><Entry entry={e} name={name} /></div>)}
              </div>
            </Fold>
          </FoldGroup>
        </div>
      )}
    </section>
  );
}

function Entry({ entry, name }: { entry: StandardEntry; name: string }) {
  return (
    <>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {entry.ids.map((id) => (
          <Link key={id} href={`/w/${id}`} className="font-display text-lg font-extrabold italic tracking-tight underline decoration-line-2 underline-offset-4 hover:decoration-paper">{id}</Link>
        ))}
        {entry.label.replace(/s$/, "") !== name && <span className="text-xs text-dim">{entry.label}</span>}
      </p>
      <p className="mt-1 text-[15px] leading-relaxed">{entry.text}</p>
    </>
  );
}
