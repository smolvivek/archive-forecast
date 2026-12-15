import type { TrendForecastModule } from "@/types/forecast";
import { AUDIENCE_PLAIN, backedBy, plainText, sureness } from "@/lib/plain";
import { ReceiptList, TriviaPanel } from "./ReceiptsDrawer";

/** The heart of each trend: the call, how sure we are, and who says so. Always visible, never hidden in a drawer. */
export default function WhyPanel({ module: m }: { module: TrendForecastModule }) {
  const b = backedBy(m.receipts);
  const s = sureness(m.horizons[m.primaryHorizon].confidence);
  return (
    <div id={`${m.slug}-why`} className="grid-editorial scroll-mt-44 gap-y-8 pb-14" data-reveal>
      <div className="col-full rule-top pt-8 lg:!col-span-5">
        <p className="text-[14px] font-medium text-vermilion">Why we think this</p>
        <p className="font-display-tight mt-2 text-[clamp(1.5rem,2.3vw,2.1rem)] leading-[1.15]">{plainText(m.whyPlain ?? m.oneLineHook)}</p>

        <div className="mt-6 max-w-[34rem] border border-[var(--rule-hairline)] bg-white p-4">
          <p className="text-[13px] font-medium text-vermilion">How sure are we?</p>
          <p className="mt-2 flex items-center gap-3 text-[18px] font-medium">
            <span aria-hidden="true" className="flex gap-1">
              {[1, 2, 3].map((i) => (
                <span key={i} className={`h-2.5 w-7 ${i <= s.dots ? "bg-vermilion" : "bg-[var(--rule-hairline)]"}`} />
              ))}
            </span>
            {s.label}
          </p>
          <p className="mt-1 text-[14px] leading-snug text-ink-soft">Based on {b.authorities} industry {b.authorities === 1 ? "authority" : "authorities"}{b.supporting ? ` and ${b.supporting} supporting ${b.supporting === 1 ? "source" : "sources"}` : ""}. {s.blurb} Our own rule of thumb, not a guarantee.</p>
        </div>

        <details className="mt-6 max-w-[34rem]">
          <summary className="cursor-pointer text-[15px] font-medium underline underline-offset-4">The backstory behind {m.trendName.charAt(0) + m.trendName.slice(1).toLowerCase()}</summary>
          <TriviaPanel module={m} />
        </details>
      </div>

      <div className="col-full rule-top pt-8 lg:!col-start-7 lg:!col-span-6">
        <p className="text-[14px] font-medium text-vermilion">The evidence · {AUDIENCE_PLAIN[m.audience]}</p>
        <div className="mt-3"><ReceiptList module={m} /></div>
      </div>
    </div>
  );
}
