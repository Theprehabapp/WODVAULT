import "server-only";
import data from "../../content/coaching.json";
import scaledData from "../../content/coaching-scaled.json";

// Standards are shown to everyone; tips and strategies are paid. Only import this from server code so it never ships to free users.
export interface Strategy {
  name: string;
  who: string;
  plan: string;
}
export interface Coaching {
  standards: string[];
  checked?: string; // date the notes were checked against official sources
  tips: string[];
  strategies: Strategy[];
  field?: { text: string; source: string }; // published results, always with its source
}

export type ScaledCoaching = Pick<Coaching, "tips" | "strategies">;

const all = data as Record<string, Coaching>;
const allScaled = scaledData as Record<string, ScaledCoaching>;

// Notes only show once the workout and the advice have been checked against
// official sources (see content/VERIFICATION.md). Unchecked notes stay hidden.
export function getCoaching(id: string): Coaching | null {
  const c = all[id];
  return c && c.checked ? c : null;
}

// Scaled notes exist from 2015 on. There is no published result line for Scaled, so none is shown.
export function getScaledCoaching(id: string): ScaledCoaching | null {
  return allScaled[id] ?? null;
}
