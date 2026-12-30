import "server-only";
import facts from "../../content/facts.json";
import scaledData from "../../content/scaled.json";
import { getCoaching } from "@/lib/coaching";
import { workouts } from "@/lib/workouts";

// Movement standards are free. The text lives in content/coaching.json, one list per workout,
// written as "Movement: rule". This file sorts those lines by movement so the same rule can be
// looked up across years. content/scaled.json holds the Scaled version of each workout from 2015 on:
// the workout, its loads and only the rules that differ from Rx. Key facts (clock, score, tiebreak, loads) live in content/facts.json.

export interface KitRow { name: string; men: string[]; women: string[] }
export interface Facts { clock: string; score: string; tiebreak: string | null; kit: KitRow[] }
export interface Rule { slug: string; name: string; text: string }
// rules: what differs from Rx. same: the Rx rules that still apply.
export interface ScaledInfo { body: string; ages: string; facts: Facts; rules: Rule[]; same: Rule[]; setup: string[] }
export interface WorkoutInfo { facts: Facts; rules: Rule[]; setup: string[]; scaled: ScaledInfo | null }

// slug, display name, words people search for, and the labels used in the standards text.
const MOVEMENTS: { slug: string; name: string; also: string; labels: string[] }[] = [
  { slug: "wall-walk", name: "Wall walk", also: "handstand line distance", labels: ["Wall walk", "Wall walks"] },
  { slug: "wall-ball", name: "Wall ball", also: "wb target height medicine ball shot", labels: ["Wall ball", "Wall-ball shots"] },
  { slug: "burpee", name: "Burpee to target", also: "reach", labels: ["Burpee"] },
  { slug: "burpee-over-the-bar", name: "Burpee over the bar", also: "bar facing burpee lateral", labels: ["Bar-facing burpee", "Burpee over the bar"] },
  { slug: "burpee-over-the-dumbbell", name: "Burpee over the dumbbell", also: "db lateral burpee", labels: ["Lateral burpee over the dumbbell"] },
  { slug: "burpee-box-jump-over", name: "Burpee box jump-over", also: "bbjo", labels: ["Burpee box jump-over"] },
  { slug: "burpee-pull-up", name: "Burpee pull-up", also: "", labels: ["Burpee pull-up"] },
  { slug: "box-jump", name: "Box jump", also: "step down height", labels: ["Box jump"] },
  { slug: "box-jump-over", name: "Box jump-over", also: "bjo step", labels: ["Box jump-over", "Box jump-overs"] },
  { slug: "box-step-up", name: "Box step-up and step-over", also: "dumbbell db medicine ball step up over", labels: ["Dumbbell box step-up", "Medicine-ball box step-overs", "Medicine-ball box step-up"] },
  { slug: "pull-up", name: "Pull-up", also: "pullup chin kipping", labels: ["Pull-ups"] },
  { slug: "chest-to-bar", name: "Chest-to-bar pull-up", also: "c2b ctb", labels: ["Chest-to-bar"] },
  { slug: "jumping-pull-up", name: "Jumping pull-up", also: "chest-to-bar c2b bar height", labels: ["Jumping pull-up", "Jumping chest-to-bar"] },
  { slug: "hanging-knee-raise", name: "Hanging knee raise", also: "t2b toes", labels: ["Hanging knee raise"] },
  { slug: "toes-to-bar", name: "Toes-to-bar", also: "t2b ttb", labels: ["Toes-to-bar"] },
  { slug: "bar-muscle-up", name: "Bar muscle-up", also: "bmu mu", labels: ["Bar muscle-up", "Bar muscle-ups"] },
  { slug: "ring-muscle-up", name: "Ring muscle-up", also: "rmu mu", labels: ["Ring muscle-up", "Ring muscle-ups"] },
  { slug: "handstand-push-up", name: "Handstand push-up", also: "hspu kipping head", labels: ["Handstand push-up"] },
  { slug: "strict-handstand-push-up", name: "Strict handstand push-up", also: "hspu shspu", labels: ["Strict handstand push-up", "Strict handstand push-ups"] },
  { slug: "handstand-walk", name: "Handstand walk", also: "hsw hs walk", labels: ["Handstand walk"] },
  { slug: "double-under", name: "Double under", also: "du skipping rope", labels: ["Double unders", "Double-unders"] },
  { slug: "single-under", name: "Single-under", also: "skipping rope", labels: ["Single-under"] },
  { slug: "bear-crawl", name: "Bear crawl", also: "", labels: ["Bear crawl"] },
  { slug: "row", name: "Row", also: "rowing rower erg calories", labels: ["Row"] },
  { slug: "shuttle-run", name: "Shuttle run", also: "running", labels: ["Shuttle run"] },
  { slug: "push-up", name: "Push-up", also: "pushup hand release", labels: ["Push-up", "Hand-release push-up"] },
  { slug: "single-leg-squat", name: "Single-leg squat", also: "pistol", labels: ["Single-leg squat"] },
  { slug: "thruster", name: "Thruster", also: "barbell", labels: ["Thruster", "Thrusters", "Thruster from the floor"] },
  { slug: "deadlift", name: "Deadlift", also: "sumo barbell dl", labels: ["Deadlift"] },
  { slug: "clean", name: "Clean", also: "power squat hang barbell", labels: ["Clean", "Cleans", "Power clean", "Squat clean", "Hang clean", "1RM clean", "Cleans and snatches"] },
  { slug: "clean-and-jerk", name: "Clean and jerk", also: "c&j squat barbell", labels: ["Clean and jerk", "Squat clean and jerk", "Jerk"] },
  { slug: "snatch", name: "Snatch", also: "power squat barbell", labels: ["Snatch", "Snatches", "Power snatch", "Squat snatch", "Cleans and snatches"] },
  { slug: "ground-to-overhead", name: "Ground to overhead", also: "g2oh gtoh", labels: ["Ground to overhead"] },
  { slug: "shoulder-to-overhead", name: "Shoulder to overhead", also: "s2oh stoh push press jerk", labels: ["Shoulder to overhead", "Push press"] },
  { slug: "overhead-squat", name: "Overhead squat", also: "ohs", labels: ["Overhead squat"] },
  { slug: "front-squat", name: "Front squat", also: "", labels: ["Front squat"] },
  { slug: "lunge", name: "Lunge", also: "walking overhead dumbbell db barbell section", labels: ["Walking lunge", "Overhead walking lunge", "Dumbbell walking lunge", "Dumbbell overhead lunge", "Dumbbell overhead walking lunge", "Dumbbell front-rack lunge", "Front-rack walking lunge"] },
  { slug: "dumbbell-snatch", name: "Dumbbell snatch", also: "db alternating", labels: ["Dumbbell snatch", "Alternating dumbbell snatch"] },
  { slug: "dumbbell-clean-and-jerk", name: "Dumbbell clean and overhead", also: "db hang jerk power", labels: ["Dumbbell hang clean and jerk", "Dumbbell hang clean to overhead", "Dumbbell power clean"] },
  { slug: "dumbbell-thruster", name: "Dumbbell thruster", also: "db", labels: ["Dumbbell thruster"] },
  { slug: "dumbbell-squat", name: "Dumbbell squat", also: "db", labels: ["Dumbbell squat"] },
];

// Labels that describe equipment or format, not a movement.
const SETUP = new Set(["Barbell", "Box", "Dumbbell", "Load", "Loads", "Complex for load", "6 minutes, from 9"]);

// Lines that carry on a movement's rule without naming it, matched on how they start.
const CARRY_ON: Record<string, [string, string][]> = {
  "11.3": [["Finish the clean", "clean-and-jerk"], ["Touch-and-go", "clean-and-jerk"]],
  "12.1": [["Miss the target", "burpee"]],
  "12.2": [["From the floor", "snatch"]],
  "15.1a": [["1RM clean and jerk", "clean-and-jerk"]],
  "20.1": [["Finish locked out", "ground-to-overhead"]],
  "21.1": [["Each rep starts", "wall-walk"]],
  "22.2": [["Touching the bar", "burpee-over-the-bar"]],
  "23.2b": [["Hip crease", "thruster"]],
};

const byLabel = new Map<string, typeof MOVEMENTS>();
for (const m of MOVEMENTS) for (const l of m.labels) byLabel.set(l, [...(byLabel.get(l) ?? []), m]);
const bySlug = new Map(MOVEMENTS.map((m) => [m.slug, m]));

// "Pull-ups: chin over the bar. Chest-to-bar: chest touches." is two movements in one line.
function split(line: string): string[] {
  return line.split(/(?<=\.) (?=[A-Z][A-Za-z- ]{2,40}: )/).reduce<string[]>((out, part) => {
    if (!out.length || byLabel.has(part.slice(0, part.indexOf(":")))) out.push(part);
    else out[out.length - 1] += ` ${part}`;
    return out;
  }, []);
}

interface Line { slugs: string[]; label: string; text: string }

function sort(id: string): { rules: Line[]; setup: string[] } {
  const rules: Line[] = [];
  const setup: string[] = [];
  for (const line of (getCoaching(id)?.standards ?? []).flatMap(split)) {
    const carry = CARRY_ON[id]?.find(([start]) => line.startsWith(start));
    if (carry) {
      const last = rules.find((r) => r.slugs.includes(carry[1]));
      if (last) last.text += ` ${line}`;
      else rules.push({ slugs: [carry[1]], label: bySlug.get(carry[1])!.name, text: line });
      continue;
    }
    const at = line.indexOf(":");
    const label = at > 0 ? line.slice(0, at) : "";
    const found = byLabel.get(label);
    if (found) {
      const rest = line.slice(at + 1).trim();
      rules.push({ slugs: found.map((m) => m.slug), label, text: rest[0].toUpperCase() + rest.slice(1) });
    } else {
      // A short "Name: rule" line we don't recognise means a new movement needs adding above. Fail the build, don't hide it.
      if (label && label.length < 40 && !/[.,]/.test(label) && !SETUP.has(label)) throw new Error(`${id}: no movement for "${label}" in src/lib/standards.ts`);
      setup.push(line);
    }
  }
  return { rules, setup };
}

// drop: Rx rules that don't apply. alike: a rule that is the same as Rx but needed rewording.
interface ScaledEntry { body: string; kit: KitRow[]; rules: string[]; drop: string[]; alike?: string[]; tiebreak?: string }
const scaledFor = (id: string) => (scaledData as Record<string, ScaledEntry>)[id];

// "Pull-ups" and "Pull-up" are the same movement, so compare names without the plural.
const singular = (label: string) => label.replace(/s$/, "").toLowerCase();

const scaledRules = (id: string) => toLines(id, scaledFor(id)?.rules ?? []);

function toLines(id: string, lines: string[]): Line[] {
  return lines.map((line) => {
    const at = line.indexOf(":");
    const label = line.slice(0, at);
    const found = byLabel.get(label);
    if (!found) throw new Error(`${id}: no movement for Scaled "${label}" in src/lib/standards.ts`);
    const rest = line.slice(at + 1).trim();
    return { slugs: found.map((m) => m.slug), label, text: rest[0].toUpperCase() + rest.slice(1) };
  });
}

function getScaled(id: string, f: Facts, rx: Rule[], rxSetup: string[]): ScaledInfo | null {
  const s = scaledFor(id);
  if (!s) return null;
  const rules = scaledRules(id);
  const alike = toLines(id, s.alike ?? []);
  const asRule = (r: Line) => ({ slug: r.slugs[0], name: r.label, text: r.text });
  for (const d of s.drop) if (!rx.some((r) => r.name === d)) throw new Error(`${id}: Scaled drops "${d}" but Rx has no such rule`);
  const gone = new Set([...s.drop, ...rules.map((r) => r.label), ...alike.map((r) => r.label)].map(singular));
  const same = rx.filter((r) => !gone.has(singular(r.name)));
  // A rule that carries over can't mention an Rx load or an Rx-only rule.
  for (const r of same) if (/Rx|\d(lb|kg)\b/.test(r.text)) throw new Error(`${id}: "${r.name}" carries over to Scaled but mentions Rx: ${r.text}`);
  return {
    body: s.body,
    // 16 and 17 year olds had their own Scaled loads until 2017.
    ages: Number(id.slice(0, 2)) < 17 ? "18 to 54" : "16 to 54",
    facts: { ...f, kit: s.kit, tiebreak: s.tiebreak ?? f.tiebreak },
    rules: rules.map(asRule),
    same: [...alike.map(asRule), ...same],
    // Setup lines that name an Rx load or a movement Scaled swaps out are covered by the workout and the table instead.
    setup: rxSetup.filter((t) => !/Rx|\dkg|\dlb|\din\)|double.under|muscle-up|toes-to-bar|handstand|chest-to-bar|wall walk|total|reps\b/i.test(t)),
  };
}

export function getInfo(id: string): WorkoutInfo | null {
  const f = (facts as Record<string, Facts>)[id];
  if (!f) return null;
  const { rules, setup } = sort(id);
  const rxRules = rules.map((r) => ({ slug: r.slugs[0], name: r.label, text: withoutLoads(r.text, f.kit) }));
  const rxSetup = setup.map((s) => withoutLoads(s, f.kit)).filter(Boolean);
  return { facts: f, rules: rxRules, setup: rxSetup, scaled: getScaled(id, f, rxRules, rxSetup) };
}

// The loads already sit in the table above the rules, so drop an opening "43kg (95lb) men, 29kg (65lb) women.",
// or a closing one. Only when every pound or inch figure in it is in that table.
function withoutLoads(text: string, kit: KitRow[]) {
  const opening = text.match(/^(?:(?:Loads?|Dumbbell|Box|Barbell): )?(?:women |men )?(?:\d+ x )?\d.*?(?:\b(?:wo)?men|lb\))\.(?:\s+|$)/)?.[0]
    ?? text.match(/ \d[\d.]*kg \([\d]+lb\) men, \d[\d.]*kg \(\d+lb\) women\.$/)?.[0];
  if (!opening) return text;
  const table = kit.flatMap((r) => [...r.men, ...r.women]).join(" ");
  const figures = [...opening.matchAll(/\(([\d, ]+)(lb|in)\)/g)].flatMap((m) => m[1].split(", ").map((n) => `(${n}${m[2]})`));
  return figures.length && figures.every((n) => table.includes(n)) ? text.replace(opening, "") : text;
}

// Workouts with word-for-word the same rule share one entry. Newest first.
export interface StandardEntry { ids: string[]; year: number; label: string; text: string }

export interface Standard {
  slug: string;
  name: string;
  also: string;
  rx: StandardEntry[];
  scaled: StandardEntry[]; // only where Scaled differs from Rx
}

const newest = [...workouts].sort((a, b) => b.y - a.y || b.c.localeCompare(a.c, undefined, { numeric: true }));

function collect(slug: string, linesFor: (id: string) => Line[]): StandardEntry[] {
  const entries: StandardEntry[] = [];
  for (const w of newest) {
    for (const r of linesFor(w.c)) {
      if (!r.slugs.includes(slug)) continue;
      const same = entries.find((e) => e.text === r.text && e.label === r.label);
      if (same) same.ids.push(w.c);
      else entries.push({ ids: [w.c], year: w.y, label: r.label, text: r.text });
    }
  }
  return entries;
}

const index: Standard[] = MOVEMENTS.map((m) => ({
  slug: m.slug, name: m.name, also: m.also,
  rx: collect(m.slug, (id) => sort(id).rules),
  scaled: collect(m.slug, scaledRules),
})).filter((m) => m.rx.length || m.scaled.length).sort((a, b) => a.name.localeCompare(b.name));

export function allStandards(): Standard[] { return index; }
export function getStandard(slug: string): Standard | null { return index.find((m) => m.slug === slug) ?? null; }
