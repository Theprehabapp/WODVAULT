// Fails the build if a banned brand word appears in source, content or public files.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const BANNED = [/cross\s*-?\s*fit/i];
const ROOTS = ["src", "content", "public"];
const SKIP = new Set(["node_modules", ".next"]);
let hits = 0;

function walk(dir) {
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const name of entries) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(tsx?|jsx?|mdx?|json|ya?ml|html|css|txt|svg|webmanifest)$/.test(name)) continue;
    readFileSync(p, "utf8").split("\n").forEach((line, i) => {
      if (BANNED.some((re) => re.test(line))) { hits++; console.error(`${p}:${i + 1}: banned word`); }
    });
  }
}
ROOTS.forEach(walk);
if (hits) { console.error(`${hits} banned-word hit(s). Remove them before shipping.`); process.exit(1); }
console.log("Banned-word check passed.");
