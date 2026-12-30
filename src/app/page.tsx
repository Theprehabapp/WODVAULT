import { existsSync } from "node:fs";
import { join } from "node:path";
import { Suspense } from "react";
import Link from "next/link";
import { StartTrialLink, TrialCta } from "@/components/TrialCta";
import Logo from "@/components/Logo";
import Archive from "@/components/Archive";
import { workouts } from "@/lib/workouts";
import { allStandards, getInfo } from "@/lib/standards";

const newestFirst = [...workouts].sort((a, b) => b.y - a.y || a.c.localeCompare(b.c, undefined, { numeric: true }));
const info = Object.fromEntries(workouts.flatMap((w) => { const i = getInfo(w.c); return i ? [[w.c, i]] : []; }));
const movements = allStandards().map(({ slug, name, also }) => ({ slug, name, also }));
const hasVideo = existsSync(join(process.cwd(), "public", "promo.mp4"));

export default function Home() {
  return (
    <main>
      <header className="mx-auto max-w-3xl px-4 pt-6 pb-8">
        <div className="flex items-center justify-between">
          <Logo size={34} />
          <Link href="/account" className="text-xs font-semibold uppercase tracking-widest text-dim hover:text-paper">Your account</Link>
        </div>

        <h1 className="mt-8 font-display text-[clamp(22px,5.6vw,34px)] font-extrabold italic uppercase leading-[1.05] tracking-tight">
          One app. Every workout<br />just one click away.
        </h1>
        <p className="mt-4 max-w-[56ch] text-[17px] leading-relaxed text-dim">
          Every Open workout since 2011.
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

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-line p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-dim">Free, always</p>
            <ul className="mt-2 grid gap-1 text-sm text-dim">
              <li>Search every workout by movement</li>
              <li>Rx and Scaled loads, men&apos;s and women&apos;s</li>
              <li>Clock, tiebreak and movement standards on every workout</li>
            </ul>
          </div>
          <div className="rounded-md border border-paper p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-paper">Your 7-day trial adds</p>
            <ul className="mt-2 grid gap-1 text-sm text-paper">
              <li>Coaching cues for every movement</li>
              <li>Pacing and setup tips</li>
              <li>Three strategies per workout</li>
              <li>Log scores and see your score to beat</li>
              <li>The WODVAULT leaderboard</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Suspense fallback={<StartTrialLink />}>
            <TrialCta />
          </Suspense>
          <a href="#archive" className="rounded-sm border border-line px-5 py-3 text-sm font-semibold text-dim hover:text-paper">
            Search the workouts
          </a>
          <Link href="/standards" className="rounded-sm border border-line px-5 py-3 text-sm font-semibold text-dim hover:text-paper">
            Movement standards
          </Link>
        </div>
      </header>

      <Archive workouts={newestFirst} info={info} movements={movements} />

      <footer className="mx-auto max-w-3xl border-t border-line px-4 pt-8 pb-12 text-xs text-dim">
        <p className="mb-2">
          Loads are men&apos;s first, then women&apos;s. Scaled starts in 2015. Workouts flagged red have a specific doubt noted on the card; check
          those against the official page before you program or compete on them.
        </p>
        <p className="mb-2"><Link href="/advice" className="underline hover:text-paper">Where the advice comes from</Link></p>
        <p>WODVAULT is an independent app built by Alessio Angelucci. It is not affiliated with or endorsed by the organiser of the Open.</p>
      </footer>
    </main>
  );
}
