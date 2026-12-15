"use client";

import { useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import type { ForecastLook, Horizon, OraclePayload, TrendForecastModule } from "@/types/forecast";
import GenreFilterBar, { type Filters } from "./GenreFilterBar";
import ForecastLookGrid from "./ForecastLookGrid";
import HorizonMatrix from "./HorizonMatrix";
import LookDetailDrawer from "./LookDetailDrawer";
import { AUDIENCE_PLAIN, CATEGORY_PLAIN, SEASON_LABEL, STATUS_PLAIN, scoreSentence } from "@/lib/plain";
import ForecastBoard from "./ForecastBoard";
import WhyPanel from "./WhyPanel";

// Page flow: broad-appeal trends first, then women and men alternating so neither is buried.
const ORDER = ["utility-shells", "white", "tailored-pants", "track-set", "skirts", "volume-light", "sheer", "violet", "velvet-satin", "maximalism"];
const rank = (slug: string) => (ORDER.includes(slug) ? ORDER.indexOf(slug) : ORDER.length);

gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);


export default function OracleBoard({ payload }: { payload: OraclePayload }) {
  const [filters, setFilters] = useState<Filters>({ genre: "ALL", season: "ALL", horizon: "PRIMARY", audience: "ALL" });
  const [lookOpen, setLookOpen] = useState<{ module: TrendForecastModule; look: ForecastLook } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const loupe = useRef<HTMLDivElement>(null);

  const change = (patch: Partial<Filters>) => {
    if (root.current) flipState.current = Flip.getState(root.current.querySelectorAll("[data-flip]"));
    setFilters((f) => ({ ...f, ...patch }));
  };

  const ordered = useMemo(() => [...payload.modules].sort((a, b) => rank(a.slug) - rank(b.slug)), [payload.modules]);

  const { modules, visibleIds, genreCounts, seasonCounts } = useMemo(() => {
    const inScope = (m: TrendForecastModule, ignoreSeason = false) =>
      (ignoreSeason || filters.season === "ALL" || m.seasons.includes(filters.season)) &&
      (filters.audience === "ALL" || m.audience === filters.audience);
    const gc: Record<string, number> = {};
    const sc: Record<string, number> = {};
    const ids = new Set<string>();
    for (const m of ordered) {
      if (inScope(m)) for (const l of m.looks) for (const g of l.genres) gc[g] = (gc[g] ?? 0) + 1;
      if (inScope(m, true) && (filters.genre === "ALL" || m.looks.some((l) => l.genres.includes(filters.genre as never)))) for (const s of m.seasons) sc[s] = (sc[s] ?? 0) + 1;
      if (inScope(m)) for (const l of m.looks) if (filters.genre === "ALL" || l.genres.includes(filters.genre as never)) ids.add(l.id);
    }
    const shown = ordered.filter((m) => inScope(m) && m.looks.some((l) => ids.has(l.id)));
    if (filters.horizon !== "PRIMARY") {
      const h = filters.horizon;
      shown.sort((a, b) => (b.horizons[h].momentum ?? -1) - (a.horizons[h].momentum ?? -1));
    }
    return { modules: shown, visibleIds: ids, genreCounts: gc, seasonCounts: sc };
  }, [ordered, filters]);

  // Reflow the look grid when filters change; first mount only reveals headers and photos.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (flipState.current) {
          Flip.from(flipState.current, {
            targets: "[data-flip]",
            duration: 0.6,
            ease: "power2.inOut",
            absolute: true,
            nested: true,
            onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.2 }),
            onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.25 }),
            onComplete: () => ScrollTrigger.refresh(),
          });
          flipState.current = null;
        }
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        flipState.current = null;
        ScrollTrigger.refresh();
      });
    },
    { scope: root, dependencies: [filters.genre, filters.season, filters.audience, filters.horizon] },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, { autoAlpha: 0, y: 24, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });
        // Shutter reveal: the frame opens from a letterbox while the photo settles from 1.08 to 1.
        gsap.utils.toArray<HTMLElement>("[data-photo]").forEach((el) => {
          const st = { trigger: el, start: "top 92%", once: true };
          gsap.fromTo(el, { clipPath: "inset(12% 0% 12% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.out", scrollTrigger: st, clearProps: "clipPath" });
          const img = el.querySelector("[data-photo-img]");
          if (img) gsap.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.5, ease: "expo.out", scrollTrigger: st });
        });
        // Kinetic headlines: each word rises out of its own mask.
        gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
          gsap.from(el.querySelectorAll("[data-word]"), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        });
        // Editor's redline: the vermilion stroke draws itself under the hook.
        gsap.utils.toArray<SVGPathElement>("[data-redline]").forEach((p) => {
          gsap.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: "expo.out", delay: 0.35, scrollTrigger: { trigger: p, start: "top 92%", once: true } });
        });
      });
      // Loupe cursor badge follows the pointer over look photos (mouse devices only).
      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
        const el = loupe.current;
        const host = root.current;
        if (!el || !host) return;
        const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
        let shown = false;
        const set = (on: boolean) => {
          if (on === shown) return;
          shown = on;
          gsap.to(el, { autoAlpha: on ? 1 : 0, scale: on ? 1 : 0.8, duration: 0.18, overwrite: "auto" });
        };
        const move = (e: PointerEvent) => {
          const t = e.target as Element;
          xTo(e.clientX + 16);
          yTo(e.clientY + 16);
          set(!!t.closest("[data-photo]") && !t.closest(".pin"));
        };
        const leave = () => set(false);
        host.addEventListener("pointermove", move);
        host.addEventListener("pointerleave", leave);
        return () => {
          host.removeEventListener("pointermove", move);
          host.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} id="forecasts" className="flex flex-col scroll-mt-12">
      <GenreFilterBar filters={filters} seasons={payload.seasons} genreCounts={genreCounts} seasonCounts={seasonCounts} onChange={change} />

      {modules.length === 0 && (
        <div className="grid-editorial py-32">
          <p className="font-display-tight col-main text-5xl">Nothing here yet.</p>
          <p className="col-main mt-4 max-w-[48ch] text-[16px]">
            Nothing matches those filters yet. We only publish a forecast once it has three separate, checkable sources, so thin areas stay empty rather than guessed. Try “All” or another vibe.
          </p>
        </div>
      )}

      <ForecastBoard modules={modules} order={ordered} />

      {ordered.map((m) => {
        const shown = modules.includes(m);
        const hz: Horizon = filters.horizon === "PRIMARY" ? m.primaryHorizon : filters.horizon;
        const sc = m.horizons[hz];
        return (
          <section key={m.slug} id={m.slug} className={`rule-bottom scroll-mt-32 ${shown ? "" : "is-hidden"}`} style={{ order: modules.indexOf(m) }} aria-labelledby={`${m.slug}-t`}>
            <div className="grid-editorial items-end gap-y-6 pb-8 pt-20 md:pt-28">
              <div className="lg:!col-span-7" data-reveal>
                <p className="text-[14px] font-medium text-vermilion">{`${String(ordered.indexOf(m) + 1).padStart(2, "0")} · ${AUDIENCE_PLAIN[m.audience]} · ${CATEGORY_PLAIN[m.category] ?? m.category} · ${m.seasons.map((s) => SEASON_LABEL[s]).join(" and ")}`}</p>
                <h2 id={`${m.slug}-t`} data-words aria-label={m.trendName} className="font-display-tight mt-2 text-[clamp(3.2rem,9vw,8.5rem)]">
                  {m.trendName.split(" ").map((w, i) => (
                    <span key={i} aria-hidden="true" className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                      <span data-word className="inline-block">{w}</span>
                    </span>
                  ))}
                </h2>
                <p className="relative mt-3 inline-block max-w-[40ch] pb-3 text-[18px] leading-snug">
                  {m.oneLineHook}
                  <svg aria-hidden="true" className="absolute -bottom-0 left-0 h-2.5 w-full overflow-visible" viewBox="0 0 300 10" preserveAspectRatio="none" fill="none">
                    <path data-redline d="M2 6 C 55 2, 100 9, 156 5 S 252 3, 298 6" pathLength={1} strokeDasharray={1} stroke="var(--accent-editorial)" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </p>
              </div>
              <div className="lg:!col-start-9 lg:!col-span-4" data-reveal>
                <p className="mb-2 text-[15px] font-medium text-vermilion">{STATUS_PLAIN[m.status]}</p>
                <p className="mb-3 text-[15px] leading-snug">{scoreSentence(sc, hz)}</p>
                <HorizonMatrix module={m} active={hz} />
              </div>
            </div>
            <WhyPanel module={m} />
            <div className="grid-editorial pb-6">
              <div className="col-full rule-top pt-8">
                <p className="text-[14px] font-medium text-vermilion">How to wear it</p>
                <p className="font-display-tight mt-1 text-[clamp(1.8rem,3.4vw,2.8rem)]">{m.looks.length} outfits to try</p>
              </div>
            </div>
            <ForecastLookGrid module={m} visibleIds={visibleIds} onOpenLook={(look) => setLookOpen({ module: m, look })} />
          </section>
        );
      })}

      <div ref={loupe} aria-hidden="true" className="stamp pointer-events-none fixed left-0 top-0 z-[55] bg-ink px-2 py-1 text-paper opacity-0 invisible">See the outfit</div>
      <LookDetailDrawer
        target={lookOpen}
        onClose={() => setLookOpen(null)}
        onOpenReceipts={(m) => {
          setLookOpen(null);
          setTimeout(() => document.getElementById(`${m.slug}-why`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
        }}
      />
    </div>
  );
}
