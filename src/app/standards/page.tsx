import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import StandardsList from "@/components/StandardsList";
import { display } from "@/components/ui";
import { allStandards } from "@/lib/standards";

export const metadata: Metadata = {
  title: "Movement standards - WODVAULT",
  description: "What counts as a rep for every Open movement, by year.",
};

export default function StandardsPage() {
  const items = allStandards().map((m) => {
    const entries = m.rx.length ? m.rx : m.scaled;
    return {
      slug: m.slug,
      name: m.name,
      also: m.also,
      latest: entries[0].ids[0],
      count: new Set(entries.flatMap((e) => e.ids)).size,
      scaledOnly: !m.rx.length,
    };
  });
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <nav className="flex items-center justify-between">
        <Link href="/" aria-label="WODVAULT home"><Logo size={24} /></Link>
        <Link href="/#archive" className="text-xs uppercase tracking-widest text-dim hover:text-paper">All workouts</Link>
      </nav>
      <h1 className={`mt-10 text-4xl ${display}`}>Movement standards</h1>
      <p className="mt-2 text-[15px] text-dim">Pick a movement to see what counts as a rep, and how the rule has read each year.</p>
      <StandardsList items={items} />
    </main>
  );
}
