// Checks key facts (content/facts.json) and Scaled versions (content/scaled.json).
// Fails the build if a workout has no key facts, or a load in content/facts.json isn't in the workout or its standards.
import { readFileSync } from "node:fs";

const read = (f) => JSON.parse(readFileSync(`content/${f}.json`, "utf8"));
const [workouts, facts, coaching, scaled] = ["workouts", "facts", "coaching", "scaled"].map(read);
const problems = [];

for (const w of workouts) {
  const f = facts[w.c];
  if (!f) { problems.push(`${w.c}: missing from facts.json`); continue; }
  const cap = w.b.split("\n")[0].match(/(\d+) Minute/i)?.[1];
  if (cap && !f.clock.includes(cap)) problems.push(`${w.c}: clock "${f.clock}" doesn't match "${w.b.split("\n")[0]}"`);
  const source = `${w.b} ${coaching[w.c]?.standards.join(" ")}`;
  const pounds = new Set(source.match(/\d+/g));
  for (const r of f.kit) {
    if (r.men.length !== r.women.length) problems.push(`${w.c}: ${r.name} has ${r.men.length} men's loads and ${r.women.length} women's`);
    for (const load of [...r.men, ...r.women])
      for (const n of load.match(/\d+(?=lb|in\))/g) ?? [])
        if (!pounds.has(n)) problems.push(`${w.c}: ${r.name} ${load} isn't in the workout`);
  }
}

// Scaled starts in 2015. Every load pair written in a Scaled workout must be in its table, and the other way round.
const pair = (men, women, unit) => `${men}/${women}${unit}`;
for (const w of workouts) {
  const s = scaled[w.c];
  if (!s) { if (w.y >= 2015) problems.push(`${w.c}: missing from scaled.json`); continue; }
  if (w.y < 2015) problems.push(`${w.c}: there was no Scaled version before 2015`);
  if (s.body.split("\n")[0] !== w.b.split("\n")[0]) problems.push(`${w.c}: Scaled first line differs from Rx`);
  const body = new Set([...s.body.matchAll(/\((\d+)(?:\/(\d+))?(lb|in)\)/g)].map((m) => pair(m[1], m[2] ?? m[1], m[3])));
  const table = new Set();
  for (const r of s.kit) {
    if (r.men.length !== r.women.length) problems.push(`${w.c}: Scaled ${r.name} has ${r.men.length} men's loads and ${r.women.length} women's`);
    if (r.name === "Wall walk line") continue;
    r.men.forEach((load, i) => {
      const [m, f] = [load, r.women[i] ?? ""].map((t) => t.match(/\((\d+)(lb|in)\)/));
      if (m && f) table.add(pair(m[1], f[1], m[2]));
    });
  }
  for (const p of body) if (!table.has(p)) problems.push(`${w.c}: Scaled workout has ${p} but the table doesn't`);
  for (const p of table) if (!body.has(p)) problems.push(`${w.c}: Scaled table has ${p} but the workout doesn't`);
}
// Scaled notes: every Scaled workout has a full set, and every load pair they mention is in that workout.
const notes = read("coaching-scaled");
const RX_ONLY = /double[- ]under|toes[- ]to[- ]bar|bar muscle/i;
for (const [id, s] of Object.entries(scaled)) {
  const n = notes[id];
  if (!n || n.tips.length < 3 || n.strategies.length !== 3) { problems.push(`${id}: Scaled notes are missing or incomplete`); continue; }
  const text = [...n.tips, ...n.strategies.flatMap((x) => [x.name, x.who, x.plan])].join(" ");
  const loads = new Set([...s.body.matchAll(/([\d.]+\/[\d.]+)kg/g)].map((m) => m[1]));
  for (const m of text.matchAll(/([\d.]+\/[\d.]+)kg/g)) if (!loads.has(m[1])) problems.push(`${id}: Scaled notes mention ${m[0]}, which isn't in the Scaled workout`);
  if (RX_ONLY.test(text)) problems.push(`${id}: Scaled notes mention an Rx-only movement: ${text.match(RX_ONLY)[0]}`);
}
for (const id of Object.keys(notes)) if (!scaled[id]) problems.push(`${id}: in coaching-scaled.json but has no Scaled workout`);
for (const id of Object.keys(scaled)) if (!workouts.some((w) => w.c === id)) problems.push(`${id}: in scaled.json but not a workout`);
for (const id of Object.keys(facts)) if (!workouts.some((w) => w.c === id)) problems.push(`${id}: in facts.json but not a workout`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("Key facts check passed.");
