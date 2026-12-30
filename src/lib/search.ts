// Search that copes with how people type: "t2b", "HSPU", "wall-walk distance", "thrusters".
const SHORT: Record<string, string> = {
  t2b: "toes to bar", ttb: "toes to bar", c2b: "chest to bar", ctb: "chest to bar",
  du: "double under", dus: "double under", mu: "muscle up", bmu: "bar muscle up", rmu: "ring muscle up",
  hspu: "handstand push up", hsw: "handstand walk", ohs: "overhead squat", db: "dumbbell",
  hkr: "hanging knee raise", su: "single under", sus: "single under",
  wb: "wall ball", bjo: "box jump over", bbjo: "burpee box jump over", pullup: "pull up", pullups: "pull up",
  pushup: "push up", pushups: "push up", g2oh: "ground to overhead", s2oh: "shoulder to overhead",
  pistol: "single leg squat", pistols: "single leg squat", kb: "kettlebell",
};
// Words about the question, not the movement.
const FILLER = new Set(["standard", "standards", "rule", "rules", "distance", "height", "weight", "weights", "load", "loads", "measurement", "measurements", "movement", "how", "far", "high", "heavy", "what", "is", "the", "a", "of", "for", "from", "does", "count", "rep", "no"]);

export function plain(s: string) {
  return s.toLowerCase().replace(/[-–/]/g, " ").replace(/[^a-z0-9.& ]/g, " ").replace(/\s+/g, " ").trim();
}

export function terms(query: string): string[] {
  const words = plain(query.replace(/\bc\s*&\s*j\b/gi, "clean and jerk")).split(" ").filter(Boolean).flatMap((w) => (SHORT[w] ?? w).split(" "));
  const useful = words.filter((w) => !FILLER.has(w));
  // Plurals: "thrusters" should find "thruster", "snatches" should find "snatch".
  return (useful.length ? useful : words).map((w) => (w.length > 4 ? w.replace(/(ch|sh)es$/, "$1").replace(/([^s])s$/, "$1") : w));
}

// Every term has to start a word in the text.
export function matches(text: string, wanted: string[]) {
  const hay = ` ${plain(text)}`;
  return wanted.every((t) => hay.includes(` ${t}`));
}
