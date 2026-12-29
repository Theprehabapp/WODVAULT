// Fails the build if a workout has no key facts, or a load in content/facts.json isn't in the workout or its standards.
import { readFileSync } from "node:fs";

const read = (f) => JSON.parse(readFileSync(`content/${f}.json`, "utf8"));
const [workouts, facts, coaching] = ["workouts", "facts", "coaching"].map(read);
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
for (const id of Object.keys(facts)) if (!workouts.some((w) => w.c === id)) problems.push(`${id}: in facts.json but not a workout`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("Key facts check passed.");
