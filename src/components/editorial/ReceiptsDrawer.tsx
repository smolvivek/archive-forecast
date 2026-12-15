"use client";

import { useEffect, useRef } from "react";
import type { TrendForecastModule } from "@/types/forecast";
import { paperDepth, staggerIn } from "@/lib/motion";
import { AUDIENCE_PLAIN, authorityOf, plainReceipt, plainText, sureness, wornByOf } from "@/lib/plain";
import Plate from "./Plate";

/** Evidence, in the order a normal person trusts it: someone famous wearing it, then the experts, then everything else. */
export function ReceiptList({ module: m }: { module: TrendForecastModule }) {
  const rows = m.receipts.map((r) => ({ r, a: authorityOf(r.sourceName), w: wornByOf(r.id) }));
  const seen = rows.filter((x) => x.w);
  const experts = rows.filter((x) => !x.w && x.a.tier === "authority");
  const rest = rows.filter((x) => !x.w && x.a.tier !== "authority");
  const links = (x: (typeof rows)[number]) => (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px]">
        <a className="text-vermilion underline underline-offset-4" href={x.r.sourceUrl} target="_blank" rel="noreferrer">Read it at {x.a.name} ↗</a>
        {x.r.verification === "VERIFIED" && <span className="text-ink-soft">✓ We checked this on the page</span>}
      </div>
      <details className="mt-3 text-[14px]">
        <summary className="cursor-pointer text-ink-soft">See the exact words</summary>
        <blockquote className="mt-2 border-l-2 border-vermilion pl-3 leading-snug">“{x.r.metricOrQuote}”</blockquote>
      </details>
    </>
  );
  const group = (title: string, note: string | null, items: typeof rows, kind: "seen" | "expert" | "rest") =>
    items.length === 0 ? null : (
      <section className="mt-6 first:mt-0">
        <p className="text-[13px] font-medium text-ink-soft">{title}</p>
        {note && <p className="text-[13px] text-ink-soft">{note}</p>}
        <ul className="mt-2 space-y-3">
          {items.map((x) => (
            <li key={x.r.id} className={`border bg-white p-4 ${kind === "rest" ? "border-[var(--rule-hairline)]" : "border-ink"}`}>
              {kind === "seen" && x.w ? (
                <>
                  <p className="font-display-tight text-[28px] leading-none">{x.w.who}</p>
                  <p className="mt-1 text-[13px] text-ink-soft">{x.w.role} · {x.w.when}</p>
                  <p className="mt-3 text-[17px] leading-snug">{x.w.who} {x.w.what}.</p>
                  <p className="mt-2 text-[13px] text-ink-soft">Reported by {x.a.name}: {x.a.credential}</p>
                </>
              ) : (
                <>
                  <p className={`font-display-tight ${kind === "expert" ? "text-[26px]" : "text-[20px]"}`}>{x.a.name}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-ink-soft">{x.a.credential}</p>
                  <p className="mt-3 text-[17px] leading-snug">{plainText(plainReceipt(x.r.id) ?? x.r.metricOrQuote)}</p>
                </>
              )}
              {links(x)}
            </li>
          ))}
        </ul>
      </section>
    );
  return (
    <div>
      {group("Seen on real people", "Well-known people wearing it, with the report that says so.", seen, "seen")}
      {group("What the experts say", "Industry sources, described in plain words.", experts, "expert")}
      {group("Also reported by", null, rest, "rest")}
    </div>
  );
}

/** The story behind the trend, in everyday language. */
export function TriviaPanel({ module: m }: { module: TrendForecastModule }) {
  const t = m.triviaDrawer;
  const a = m.artifact;
  return (
    <section className="mt-8">
      <h4 className="text-[13px] font-medium text-vermilion">The backstory</h4>
      <p className="font-display-tight mt-2 text-3xl">{t.headline}</p>
      <p className="mt-3 text-[16px] leading-relaxed">{plainText(t.quickRead)}</p>
      <figure className="mt-4 max-w-[240px]">
        <Plate src={a.imageUrl} alt={`${a.title}, ${a.date}`} width={a.width} height={a.height} sizes="240px" fit="contain" />
        <figcaption className="mt-2 text-[13px] text-ink-soft">
          {a.title}, {a.date}. From the {a.institution} collection.{" "}
          <a className="text-vermilion underline underline-offset-4" href={a.objectUrl} target="_blank" rel="noreferrer">See it at the museum ↗</a>
        </figcaption>
      </figure>
      <details className="mt-4 text-[14px]">
        <summary className="cursor-pointer text-ink-soft">Museum catalogue details</summary>
        <p className="mt-2 leading-snug text-ink-soft">{plainText(t.archivalNote)}</p>
        <p className="mt-1 text-[13px] text-ink-soft">{a.credit}</p>
      </details>
    </section>
  );
}

interface Props {
  module: TrendForecastModule | null;
  onClose: () => void;
}

/** Slide-over (>= 1024px) / bottom sheet (< 1024px): the short answer, who says so, and the backstory. */
export default function ReceiptsDrawer({ module: m, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (m && !d.open) {
      d.showModal();
      paperDepth(true);
      staggerIn(d);
    }
    if (!m) {
      if (d.open) d.close();
      paperDepth(false);
    }
  }, [m]);

  const s = m ? sureness(m.horizons[m.primaryHorizon].confidence) : null;
  return (
    <dialog ref={ref} className="drawer" aria-label={m ? `Why we think this: ${m.trendName}` : "Why we think this"} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      {m && s && (
        <>
          <div className="flex items-start justify-between gap-4">
            <p className="text-[13px] font-medium text-vermilion">Why we think this</p>
            <button type="button" className="text-[14px] underline underline-offset-4" onClick={() => ref.current?.close()}>Close</button>
          </div>
          <h3 className="font-display-tight mt-3 text-4xl">{m.trendName}</h3>
          <p className="mt-1 text-[14px] text-ink-soft">{AUDIENCE_PLAIN[m.audience]}</p>

          <p className="mt-5 text-[17px] leading-relaxed">{plainText(m.whyPlain ?? m.oneLineHook)}</p>

          <div className="mt-6 border border-[var(--rule-hairline)] bg-white p-4">
            <p className="text-[13px] font-medium text-vermilion">How sure are we?</p>
            <p className="mt-2 flex items-center gap-3 text-[17px] font-medium">
              <span aria-hidden="true" className="flex gap-1">
                {[1, 2, 3].map((i) => (
                  <span key={i} className={`h-2.5 w-6 ${i <= s.dots ? "bg-vermilion" : "bg-[var(--rule-hairline)]"}`} />
                ))}
              </span>
              {s.label}
            </p>
            <p className="mt-1 text-[14px] leading-snug text-ink-soft">{s.blurb} This is our own rule of thumb, not a guarantee.</p>
          </div>

          <h4 className="mt-8 text-[13px] font-medium text-vermilion">The evidence</h4>
          <div className="mt-3"><ReceiptList module={m} /></div>

          <TriviaPanel module={m} />
        </>
      )}
    </dialog>
  );
}
