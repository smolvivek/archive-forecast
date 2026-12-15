import type { Horizon, TrendForecastModule } from "@/types/forecast";
import { HORIZON_LABEL as LABEL, STAGE_PLAIN } from "@/lib/plain";

/** Four hairline bars, one per horizon. Unscored horizons say why instead of showing a number. */
export default function HorizonMatrix({ module: m, active }: { module: TrendForecastModule; active: Horizon }) {
  const hs = Object.keys(LABEL) as Horizon[];
  return (
    <div className="stamp" role="table" aria-label="How strong this trend is, by how far ahead">
      {hs.map((h) => {
        const s = m.horizons[h];
        const on = h === active;
        return (
          <div key={h} role="row" className={`grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 py-1 ${on ? "text-ink" : "text-ink-soft"}`}>
            <span role="cell" className={on ? "text-vermilion" : ""}>{LABEL[h]}</span>
            <span role="cell" className="relative block h-px bg-[var(--rule-hairline)]">
              {s.momentum !== null && <span className={`absolute left-0 top-[-1px] block h-[3px] ${on ? "bg-vermilion" : "bg-ink"}`} style={{ width: `${s.momentum}%` }} />}
            </span>
            <span role="cell" className="min-w-[8rem] text-right">
              {s.momentum === null ? "No call yet" : STAGE_PLAIN[s.stage]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
