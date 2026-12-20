import "server-only";
import data from "../../content/coaching.json";

// Standards are shown to everyone; tips and strategies are paid. Only import this from server code so it never ships to free users.
export interface Strategy {
  name: string;
  who: string;
  plan: string;
}
export interface Coaching {
  standards: string[];
  tips: string[];
  strategies: Strategy[];
}

const all = data as Record<string, Coaching>;

export function getCoaching(id: string): Coaching | null {
  return all[id] ?? null;
}
