import { existsSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import Archive from "@/components/Archive";
import { workouts } from "@/lib/workouts";

const newestFirst = [...workouts].sort((a, b) => b.y - a.y || a.c.localeCompare(b.c, undefined, { numeric: true }));
const hasVideo = existsSync(join(process.cwd(), "public", "promo.mp4"));
const first = workouts[0]?.c;
const last = workouts[workouts.length - 1]?.c;

export default function Home() {
  return (
    <main>
      <header className="mx-auto max-w-3xl px-4 pt-6 pb-8">
        <div className="flex items-center justify-between">
          <div className="font-display text-[clamp(28px,8vw,38px)] font-extrabold italic leading-none tracking-tight">
            WOD<span className="text-transparent [-webkit-text-stroke:1.3px_var(--paper)]">VAULT</span>
          </div>
          <Link href="/account" className="text-xs font-semibold uppercase tracking-widest text-dim hover:text-paper">Your account</Link>
        </div>

        <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.3em] text-dim">Every Open workout, {first} to {last}</p>
        <h1 className="mt-3 font-display text-[clamp(34px,9vw,56px)] font-extrabold italic uppercase leading-[0.95] tracking-tight">
          Know the workout.<br />Know your number.<br />Beat it.
        </h1>
        <p className="mt-4 max-w-[56ch] text-dim">
          Find any workout in two taps, see the loads in kilos and pounds, and run the clock. Log your scores and you&apos;ll
          always know the one you need to beat when a workout comes back around.
        </p>

        {/* Product video slot: shows once /public/promo.mp4 (and promo-poster.jpg) are added. */}
        {hasVideo && (
        <div className="mt-6 aspect-video w-full overflow-hidden rounded-lg border border-line bg-surface">
          <video
            className="h-full w-full object-cover"
            src="/promo.mp4"
            poster="/promo-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="WODVAULT product walkthrough"
          />
        </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="/signup" className="rounded-md border border-paper bg-paper px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-ink">
            Start your 7-day free trial
          </a>
          <a href="#archive" className="rounded-md border border-line px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-dim hover:text-paper">
            Browse workouts
          </a>
        </div>
      </header>

      <Archive workouts={newestFirst} />

      <footer className="mx-auto max-w-3xl border-t border-line px-4 pt-8 pb-12 text-xs text-dim">
        <p className="mb-2">
          Loads are men&apos;s Rx first, then women&apos;s Rx. Workouts flagged red have a specific doubt noted on the card; check
          those against the official page before you program or compete on them.
        </p>
        <p>WODVAULT is an independent app made by Tribe HQ. It is not affiliated with or endorsed by the organiser of the Open.</p>
      </footer>
    </main>
  );
}
