import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { display, kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Where the advice comes from - WODVAULT" };

const sections = [
  {
    title: "The workouts and rules",
    body: "Reps, loads, caps and movement standards are checked against the official scorecard where we could get it, and against published summaries of it where we couldn't. If the two ever differ, the official page wins.",
  },
  {
    title: "How the field did",
    body: "These lines are published results, with the source named under each one. Most come from Beyond the Whiteboard's analysis of Open scores. The rest come from a peer-reviewed study of Open scores from 2011 to 2022. That study only counts people who did every workout Rx, so its scores run higher than the whole field's. We found no published results for Scaled, so Scaled notes don't quote any.",
  },
  {
    title: "Cues, tips and strategies",
    body: "These are our suggestions, not measured fact. Research on this kind of workout is thin. Two studies we read link better scores to a fast pace you can hold, with fewer breaks. No study we found tests exact set sizes, so treat ours as a starting point and change them to suit you. Workouts from 2015 on have separate notes for Rx and Scaled.",
  },
  {
    title: "Who is behind it",
    body: "WODVAULT is made by Tribe HQ, and the advice comes from us. The rules and results are checked against the sources above. When we find a mistake, we fix it.",
  },
  {
    title: "Before you start",
    body: "This is general training information, not medical advice. It can't see how you move or what you've been injured by. Scale the load or the movement if you can't do it well, stop if something hurts, and work with a coach in person if you're new to any of these lifts or skills.",
  },
];

export default function AdvicePage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <nav className="flex items-center justify-between">
        <Link href="/" aria-label="WODVAULT home"><Logo size={24} /></Link>
        <Link href="/#archive" className="text-xs uppercase tracking-widest text-dim hover:text-paper">All workouts</Link>
      </nav>
      <h1 className={`mt-10 text-4xl ${display}`}>Where the advice comes from</h1>
      {sections.map((s) => (
        <section key={s.title} className="mt-8">
          <h2 className={kicker}>{s.title}</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-paper">{s.body}</p>
        </section>
      ))}
    </main>
  );
}
