import Link from "next/link";
import Logo from "@/components/Logo";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getViewer } from "@/lib/access";
import { getCoaching, getScaledCoaching, type Coaching, type ScaledCoaching } from "@/lib/coaching";
import { getInfo } from "@/lib/standards";
import WorkoutVersion, { PickVersion } from "@/components/ScaleSwitch";
import { cuesFor } from "@/lib/movementCues";
import { repeatChain, yearOf } from "@/lib/chain";
import { createClient } from "@/lib/supabase/server";
import { workouts } from "@/lib/workouts";
import { deleteScore } from "@/app/w/actions";
import Rich from "@/components/Rich";
import { Fold, FoldGroup } from "@/components/Fold";
import ScoreForm from "@/components/ScoreForm";
import Board, { type BoardOption, type BoardRow } from "@/components/Board";
import { display, ghostBtn, kicker, primaryBtn } from "@/components/ui";

export function generateStaticParams() {
  return workouts.map((w) => ({ id: w.c }));
}

export async function generateMetadata({ params }: PageProps<"/w/[id]">) {
  const { id } = await params;
  const w = workouts.find((x) => x.c === id);
  return { title: w ? `${w.c} ${w.n} - WODVAULT` : "WODVAULT" };
}

const scaleName: Record<string, string> = { rx: "Rx", scaled: "Scaled", foundations: "Foundations" };

function showScore(raw: string, scoreType: string) {
  if (scoreType === "time" && !raw.includes(":")) return `${raw} reps (capped)`;
  if (scoreType === "load") return `${raw} kg`;
  if (scoreType === "reps") return `${raw} reps`;
  return raw;
}

export default async function WorkoutPage({ params }: PageProps<"/w/[id]">) {
  const { id } = await params;
  const w = workouts.find((x) => x.c === id);
  if (!w) notFound();
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <nav className="flex items-center justify-between">
        <Link href="/" aria-label="WODVAULT home"><Logo size={24} /></Link>
        <Link href="/#archive" className="text-xs uppercase tracking-widest text-dim hover:text-paper">All workouts</Link>
      </nav>
      <p className={`mt-10 ${kicker}`}>{w.y}{w.r ? ` · Repeat of ${w.r}` : ""}</p>
      <h1 className={`mt-2 text-5xl ${display}`}>{w.c}</h1>
      <p className="mt-1 text-lg text-paper">{w.n}</p>
      <WorkoutVersion body={w.b} info={getInfo(w.c)} />
      {w.k && <p className="mt-2 text-sm text-warn">{w.k}</p>}
      <Suspense fallback={<p className="mt-10 text-dim">Loading...</p>}>
        <Member id={w.c} tiebreak={/tiebreak/i.test(w.b)} />
      </Suspense>
    </main>
  );
}

function Locked({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="mt-10 rounded-md border border-line p-5">
      <p className={kicker}>Paid plan</p>
      <h2 className={`mt-2 text-2xl ${display}`}>Coaching for this workout</h2>
      <ul className="mt-3 grid gap-1 text-sm text-dim">
        <li>Coaching cues for every movement</li>
        <li>Pacing and setup tips</li>
        <li>Three strategies, from finish-the-workout to send-it, for Rx and for Scaled from 2015 on</li>
        <li>Log your score, see your score to beat, climb the leaderboard</li>
      </ul>
      <div className="mt-5">
        {signedIn ? (
          <p className="text-sm text-paper">Your trial has ended. <Link href="/account" className="underline">Pick a plan</Link> to keep the coaching, scores and leaderboard.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Link href="/signup" className={primaryBtn}>Start your 7-day free trial</Link>
            <Link href="/login" className={ghostBtn}>Sign in</Link>
          </div>
        )}
      </div>
    </section>
  );
}

type NotesProps = ScaledCoaching & Pick<Coaching, "field"> & { cues: ReturnType<typeof cuesFor>; scaled?: boolean };

// Paid notes for one version of the workout.
function Notes({ field, tips, strategies, cues, scaled }: NotesProps) {
  return (
    <div>
      <FoldGroup title="Coaching">
        {cues.length > 0 && (
          <Fold title="Coaching cues" hint={cues.length}>
            <div className="grid gap-4">
              {cues.map((m) => (
                <div key={m.name}>
                  <h4 className="text-sm font-semibold text-paper">{m.name}</h4>
                  <ul className="mt-1.5 grid gap-1.5 text-[15px] leading-relaxed">
                    {m.cues.map((c) => <li key={c} className="border-l-2 border-line-2 pl-3">{c}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </Fold>
        )}
        <Fold title="Tips" hint={tips.length}>
          <ul className="grid gap-2.5 text-[15px] leading-relaxed">
            {tips.map((c) => <li key={c} className="border-l-2 border-line-2 pl-3"><Rich text={c} /></li>)}
          </ul>
        </Fold>
        <Fold title="Three ways to attack it" hint={strategies.length}>
          <div className="divide-y divide-line rounded-md border border-line bg-surface px-4">
            {strategies.map((s) => (
              <Fold key={s.name} title={s.name} sub={s.who}>
                <p className="text-[15px] leading-relaxed"><Rich text={s.plan} /></p>
              </Fold>
            ))}
          </div>
          <p className="mt-3 text-xs text-dim">
            Set sizes and pacing are our suggestions, not measured fact. Adjust them to you, and scale or stop if your form goes or something hurts.{" "}
            <Link href="/advice" className="underline">Where the advice comes from</Link>
          </p>
        </Fold>
        {field && (
          <Fold title="How the field did">
            <p className="text-[15px] leading-relaxed text-paper">{field.text}</p>
            <p className="mt-2 text-xs text-dim">Source: {field.source}.</p>
          </Fold>
        )}
      </FoldGroup>
      {scaled && <p className="mt-3 text-xs text-dim">These notes are for Scaled. We only show results we can source, and those are all Rx, so switch to Rx to see how the field did.</p>}
    </div>
  );
}

async function Member({ id, tiebreak }: { id: string; tiebreak: boolean }) {
  const viewer = await getViewer();
  if (!viewer?.paid) return <Locked signedIn={!!viewer} />;

  const coaching = getCoaching(id);
  const scaledCoaching = getScaledCoaching(id);
  const scaledBody = getInfo(id)?.scaled?.body;
  const rxNotes = coaching
    ? <Notes {...coaching} cues={cuesFor(workouts.find((x) => x.c === id)?.b ?? "")} />
    : <p className="text-sm text-dim">Coaching notes for this workout are being checked against the official standards before they go up. Score logging and the leaderboard work now.</p>;
  const scaledNotes = scaledCoaching && scaledBody ? <Notes {...scaledCoaching} cues={cuesFor(scaledBody)} scaled /> : null;
  const chain = repeatChain(id);
  const supabase = await createClient();
  // Men's or women's: start the form and the board on the division this athlete last logged.
  const { data: last } = await supabase
    .from("scores")
    .select("division")
    .eq("user_id", viewer.userId)
    .not("division", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const myDivision = last?.division === "men" || last?.division === "women" ? (last.division as "men" | "women") : null;
  const [{ data: wRow }, { data: mine }, ...boards] = await Promise.all([
    supabase.from("workouts").select("score_type, time_cap_seconds").eq("id", id).maybeSingle(),
    supabase
      .from("scores")
      .select("id, workout_id, scale, division, raw, comparable, done_on, notes")
      .eq("user_id", viewer.userId)
      .in("workout_id", chain)
      .order("done_on", { ascending: false }),
    ...(["rx", "scaled", "foundations"] as const).map((s) => supabase.rpc("leaderboard_filtered", { p_workout: id, p_scale: s, p_limit: 100, p_division: myDivision ?? "" })),
    ...(["rx", "scaled", "foundations"] as const).map((s) => supabase.rpc("leaderboard_options", { p_workout: id, p_scale: s })),
  ]);
  const scoreType = wRow?.score_type ?? "reps";
  const rows: Record<string, BoardRow[]> = {
    rx: (boards[0].data ?? []) as BoardRow[],
    scaled: (boards[1].data ?? []) as BoardRow[],
    foundations: (boards[2].data ?? []) as BoardRow[],
  };
  const options: Record<string, BoardOption[]> = {
    rx: (boards[3].data ?? []) as BoardOption[],
    scaled: (boards[4].data ?? []) as BoardOption[],
    foundations: (boards[5].data ?? []) as BoardOption[],
  };

  // Score to beat: your best on this workout or any repeat of it, per division.
  const toBeat = (["rx", "scaled", "foundations"] as const)
    .map((s) => {
      const list = (mine ?? []).filter((m) => m.scale === s);
      if (!list.length) return null;
      const best = list.reduce((a, b) => (Number(b.comparable) > Number(a.comparable) ? b : a));
      return { scale: s, best };
    })
    .filter((x) => x !== null);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      {viewer.trialDaysLeft !== null && (
        <p className="mt-6 text-xs uppercase tracking-widest text-dim">
          Trial: {viewer.trialDaysLeft} {viewer.trialDaysLeft === 1 ? "day" : "days"} left
        </p>
      )}

      <div className="mt-10 grid gap-10">
        {rxNotes && scaledNotes ? <PickVersion rx={rxNotes} scaled={scaledNotes} /> : rxNotes}

        <FoldGroup title="Scores">
          <Fold title="Log a score" hint={toBeat.length ? `To beat: ${showScore(toBeat[0].best.raw, scoreType)}` : undefined}>
            {toBeat.length ? (
              <div className="mb-5">
                <p className={kicker}>Score to beat</p>
                <ul className="mt-2 grid gap-1">
                  {toBeat.map((t) => (
                    <li key={t.scale} className="flex items-baseline gap-3">
                      <span className="w-24 text-xs uppercase tracking-widest text-dim">{scaleName[t.scale]}</span>
                      <span className={`text-3xl ${display}`}>{showScore(t.best.raw, scoreType)}</span>
                      <span className="text-xs text-dim">
                        {t.best.workout_id !== id ? `on ${t.best.workout_id} (${yearOf(t.best.workout_id)})` : t.best.done_on}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mb-4 text-sm text-dim">Log your first score and it becomes the one to beat{chain.length > 1 ? `, here and on ${chain.filter((c) => c !== id).join(", ")}` : ""}.</p>
            )}
            <ScoreForm workout={id} scoreType={scoreType} capSeconds={wRow?.time_cap_seconds ?? null} tiebreak={tiebreak} today={today} division={myDivision} />
          </Fold>

          {!!mine?.length && (
            <Fold title="Your history" hint={mine.length}>
              <ul className="divide-y divide-line">
                {mine.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 py-2.5 text-sm">
                    <span className="w-24 font-mono text-xs text-dim">{m.done_on}</span>
                    <span className="w-16 text-xs uppercase tracking-widest text-dim">{scaleName[m.scale]}{m.division ? ` ${m.division === "men" ? "M" : "W"}` : ""}</span>
                    <span className="flex-1 text-paper">
                      {showScore(m.raw, scoreType)}
                      {m.workout_id !== id && <span className="ml-2 text-xs text-dim">on {m.workout_id}</span>}
                      {m.notes && <span className="ml-2 text-xs text-dim">{m.notes}</span>}
                    </span>
                    <form action={deleteScore}>
                      <input type="hidden" name="id" value={m.id} />
                      <button type="submit" className="text-xs text-dim hover:text-warn" aria-label={`Delete score from ${m.done_on}`}>Delete</button>
                    </form>
                  </li>
                ))}
              </ul>
            </Fold>
          )}

          <Fold title="Leaderboard">
            <p className="mb-3 text-xs text-dim">WODVAULT athletes only. Best score per athlete.</p>
            <Board workout={id} rows={rows} options={options} initialDivision={myDivision ?? ""} />
          </Fold>
        </FoldGroup>
      </div>
    </>
  );
}
