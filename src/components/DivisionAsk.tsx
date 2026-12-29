import { setDivision } from "@/app/profile/actions";

const btn = "rounded-sm border px-4 py-2 text-xs font-semibold uppercase tracking-widest";

// Asks once, then lets the member change it from their account page.
export default function DivisionAsk({ current, prompt }: { current: "men" | "women" | null; prompt?: boolean }) {
  return (
    <form action={setDivision} className={prompt ? "mt-6 rounded-md border border-paper p-4" : "mt-6"}>
      <p className="text-sm text-paper">
        {prompt ? "Which division do you compete in?" : "Leaderboard division"}
      </p>
      {prompt && (
        <p className="mt-1 text-xs text-dim">Leaderboards are now split into men&apos;s and women&apos;s. Your scores show once you choose.</p>
      )}
      <div className="mt-3 flex gap-2">
        {(["men", "women"] as const).map((d) => (
          <button
            key={d}
            type="submit"
            name="division"
            value={d}
            aria-pressed={current === d}
            className={`${btn} ${current === d ? "border-paper bg-paper text-ink" : "border-line text-dim hover:text-paper"}`}
          >
            {d === "men" ? "Men's" : "Women's"}
          </button>
        ))}
      </div>
    </form>
  );
}
