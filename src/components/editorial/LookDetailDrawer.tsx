"use client";

import { genreLabel } from "@/lib/plain";
import { useEffect, useRef } from "react";
import type { ForecastLook, TrendForecastModule } from "@/types/forecast";
import { paperDepth, staggerIn } from "@/lib/motion";
import CitationStamp from "./CitationStamp";

interface Props {
  target: { module: TrendForecastModule; look: ForecastLook } | null;
  onClose: () => void;
  onOpenReceipts: (m: TrendForecastModule) => void;
}

/** Outfit breakdown, 3 styling rules, photo credit, and a compact receipt strip. */
export default function LookDetailDrawer({ target, onClose, onOpenReceipts }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (target && !d.open) {
      d.showModal();
      paperDepth(true);
      staggerIn(d);
    }
    if (!target) {
      if (d.open) d.close();
      paperDepth(false);
    }
  }, [target]);

  const m = target?.module;
  const look = target?.look;
  return (
    <dialog ref={ref} className="drawer" aria-label={look ? `Outfit: ${look.caption ?? look.title}` : "Outfit"} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      {m && look && (
        <>
          <div className="flex items-start justify-between gap-4">
            <p className="text-[13px] font-medium text-vermilion">The outfit</p>
            <button type="button" className="text-[14px] underline underline-offset-4" onClick={() => ref.current?.close()}>Close</button>
          </div>
          <h3 className="font-display-tight mt-3 text-4xl leading-tight">{look.caption ?? look.title}</h3>
          <p className="mt-2 text-[15px] leading-snug text-ink-soft">In the photo: {look.title.charAt(0).toLowerCase() + look.title.slice(1)}.</p>
          <p className="mt-2 text-[14px] text-ink-soft">Part of: {m.trendName.charAt(0) + m.trendName.slice(1).toLowerCase()} · {look.genres.map(genreLabel).join(" · ")}</p>

          <p className="rule-top mt-6 pt-3 text-[13px] font-medium text-vermilion">How to wear it</p>
          <ol className="mt-2">
            {look.howToCarryIt.map((r, i) => (
              <li key={r} className="flex gap-3 py-1.5 text-[16px] leading-snug">
                <span className="text-[13px] font-medium text-vermilion">{String(i + 1).padStart(2, "0")}</span>
                <span>{r}</span>
              </li>
            ))}
          </ol>

          <p className="rule-top mt-6 pt-3 text-[13px] font-medium text-vermilion">The pieces</p>
          <ul className="mt-2">
            {look.hotspots.map((h) => (
              <li key={h.number} className="rule-top py-2">
                <p className="text-[16px] font-medium"><span className="text-vermilion">{h.number}.</span> {h.itemName}</p>
                {!/^Seen in photo/.test(h.fabricSpec) && <p className="text-[13px] text-ink-soft">{h.fabricSpec}</p>}
                <p className="text-[15px] leading-snug">{h.stylingNote}</p>
              </li>
            ))}
          </ul>

          <p className="rule-top mt-6 pt-3 text-[13px] font-medium text-vermilion">Why this is on trend</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {m.receipts.map((r) => (
              <CitationStamp key={r.id} receipt={r} onClick={() => onOpenReceipts(m)} />
            ))}
          </div>

          <p className="rule-top mt-6 pt-3 text-[13px] text-ink-soft">
            Photo: {look.photographerCredit} ·{" "}
            <a className="text-vermilion underline underline-offset-4" href={look.photoSourceUrl} target="_blank" rel="noreferrer">Source ↗</a> · {look.license}
          </p>
          <p className="mt-2 text-[13px] text-ink-soft">A reference look: a stock photo that shows this idea being worn. It isn’t a runway image.</p>
        </>
      )}
    </dialog>
  );
}
