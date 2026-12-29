import Link from "next/link";
import { notFound } from "next/navigation";
import Logo from "@/components/Logo";
import { display, kicker } from "@/components/ui";
import { allStandards, getStandard, type Standard } from "@/lib/standards";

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
  const [latest, ...earlier] = m.entries;
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <nav className="flex items-center justify-between">
        <Link href="/" aria-label="WODVAULT home"><Logo size={24} /></Link>
        <Link href="/standards" className="text-xs uppercase tracking-widest text-dim hover:text-paper">All standards</Link>
      </nav>
      <h1 className={`mt-10 text-4xl ${display}`}>{m.name}</h1>
      <section className="mt-6 rounded-md border border-paper p-4">
        <p className={kicker}>Most recent, {latest.year}</p>
        <Entry entry={latest} name={m.name} />
      </section>
      {earlier.length > 0 && (
        <section className="mt-8">
          <p className={kicker}>Earlier wording</p>
          <div className="mt-1 divide-y divide-line">
            {earlier.map((e) => <div key={e.ids[0]} className="py-3"><Entry entry={e} name={m.name} /></div>)}
          </div>
        </section>
      )}
      <p className="mt-6 text-xs text-dim">
        Rx only, summarised in our words. Shorter wording in an older year doesn&apos;t always mean a looser rule. The official standards for that year are the final word.
      </p>
    </main>
  );
}

function Entry({ entry, name }: { entry: Standard["entries"][number]; name: string }) {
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
