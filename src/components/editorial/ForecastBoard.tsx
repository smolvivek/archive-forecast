import Image from "next/image";
import type { TrendForecastModule } from "@/types/forecast";
import { AUDIENCE_PLAIN, STAGE_PLAIN, backedBy, sureness, wornByOf } from "@/lib/plain";
import { BLUR } from "./Plate";

/** The forecast at a glance: every call, how it's moving, how sure we are, and the one-line reason. */
export default function ForecastBoard({ modules, order }: { modules: TrendForecastModule[]; order: TrendForecastModule[] }) {
  if (!modules.length) return null;
  return (
    <section aria-labelledby="board-t" className="rule-bottom bg-paper-alt py-14 md:py-20">
      <div className="grid-editorial gap-y-8">
        <div className="col-full lg:!col-span-8">
          <p className="text-[14px] font-medium text-vermilion">The forecast</p>
          <h2 id="board-t" className="font-display-tight mt-2 text-[clamp(2.6rem,6.5vw,5.6rem)]">What’s coming, and how sure we are.</h2>
          <p className="mt-4 max-w-[58ch] text-[18px] leading-relaxed">
            Every call below comes with the evidence behind it. Pick one to read why we think it, then see how to wear it.
          </p>
        </div>
        <ol className="col-full border-t border-[var(--rule-hairline)]">
          {modules.map((m) => {
            const h = m.horizons[m.primaryHorizon];
            const s = sureness(h.confidence);
            return (
              <li key={m.slug} className="border-b border-[var(--rule-hairline)]">
                <a href={`#${m.slug}-why`} className="group grid grid-cols-[64px_1fr] items-center gap-x-4 gap-y-2 py-4 md:grid-cols-[72px_minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1.3fr)_auto] md:gap-x-8">
                  <span className="relative block aspect-[3/4] w-full overflow-hidden bg-paper row-span-3 md:row-span-1">
                    <Image src={m.looks[0].heroImageUrl} alt="" fill sizes="72px" placeholder="blur" blurDataURL={BLUR} className="object-cover" />
                  </span>
                  <span>
                    <span className="block text-[12px] font-medium text-vermilion">{String(order.indexOf(m) + 1).padStart(2, "0")} · {AUDIENCE_PLAIN[m.audience]}</span>
                    <span className="font-display-tight block text-[clamp(1.7rem,3vw,2.5rem)] group-hover:text-vermilion">{m.trendName.charAt(0) + m.trendName.slice(1).toLowerCase()}</span>
                    <span className="mt-1 block max-w-[46ch] text-[15px] leading-snug text-ink-soft">{m.oneLineHook}</span>
                    <span className="mt-1 block max-w-[46ch] text-[13px] font-medium">{(() => { const w = m.receipts.map((r) => wornByOf(r.id)).filter((x): x is NonNullable<typeof x> => !!x); return w.length ? `Seen on ${w.map((x) => x.who).join(" · ")}` : `Backed by ${backedBy(m.receipts).names.join(", ") || "fashion press"}`; })()}</span>
                  </span>
                  <span className="text-[15px]">
                    <span className="block text-[12px] text-ink-soft">Where it is now</span>
                    <span className="font-medium">{h.momentum === null ? "Too early to call" : STAGE_PLAIN[h.stage]}</span>
                  </span>
                  <span className="text-[15px]">
                    <span className="block text-[12px] text-ink-soft">How sure are we?</span>
                    <span className="flex items-center gap-2 font-medium">
                      <span aria-hidden="true" className="flex gap-1">
                        {[1, 2, 3].map((i) => (
                          <span key={i} className={`h-2 w-5 ${i <= s.dots ? "bg-vermilion" : "bg-[var(--rule-hairline)]"}`} />
                        ))}
                      </span>
                      {s.label}
                    </span>
                  </span>
                  <span className="text-[14px] font-medium underline underline-offset-4 group-hover:text-vermilion md:justify-self-end">Why we think this ↓</span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
