import { kicker } from "@/components/ui";

// Drop-down sections, all closed to start with. Native <details>, so they work before the page's
// script loads and the browser handles keyboard and screen readers.
export function FoldGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section>
      {title && <h2 className={`mb-3 ${kicker}`}>{title}</h2>}
      <div className="divide-y divide-line border-y border-line">{children}</div>
    </section>
  );
}

// hint: a few words on the right of the row, such as a count. sub: a line under the title.
export function Fold({ title, hint, sub, children }: { title: string; hint?: React.ReactNode; sub?: string; children: React.ReactNode }) {
  return (
    <details className="[&[open]>summary>svg]:rotate-180">
      <summary className="flex min-h-13 cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug text-paper">{title}</h3>
          {sub && <span className="mt-0.5 block text-xs leading-snug text-dim">{sub}</span>}
        </span>
        {hint != null && <span className="shrink-0 font-mono text-[11px] text-dim">{hint}</span>}
        <svg aria-hidden viewBox="0 0 12 12" className="size-3 shrink-0 text-dim transition-transform" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M2 4l4 4 4-4" />
        </svg>
      </summary>
      <div className="pt-1 pb-5">{children}</div>
    </details>
  );
}
