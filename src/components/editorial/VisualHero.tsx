"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { OraclePayload } from "@/types/forecast";
import { SEASON_LABEL } from "@/lib/plain";

gsap.registerPlugin(useGSAP);

const WORDS = ["Streetwear", "Everyday wear", "Outdoor & utility", "Airport", "Gym & recovery", "Work & café", "Night out", "Weekend street"];
const STRIPS = 6;
const pad = (n: number) => String(n).padStart(3, "0");

function Chars({ text }: { text: string }) {
  return (
    <>
      {text.split("").map((c, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
          <span data-char className="inline-block">{c === " " ? " " : c}</span>
        </span>
      ))}
    </>
  );
}

/** Typographic cover with a full intro: ink loader (counter + cycling vibes), six-shutter reveal, kinetic type. */
export default function VisualHero({ payload }: { payload: OraclePayload }) {
  const root = useRef<HTMLElement>(null);
  const looks = payload.modules.reduce((n, m) => n + m.looks.length, 0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const loader = q("[data-loader]")[0] as HTMLElement;
      const html = document.documentElement;
      const mm = gsap.matchMedia();

      // Reduced motion, or a deep link (#section): no intro at all.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        loader.style.display = "none";
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (window.location.hash) {
          loader.style.display = "none";
          return;
        }
        html.style.overflow = "hidden";
        window.scrollTo(0, 0);

        // Starting states for the hero (the loader covers them until the shutters open).
        gsap.set(q("[data-char]"), { yPercent: 115 });
        gsap.set(q("[data-slash]"), { scaleY: 0, transformOrigin: "50% 100%" });
        gsap.set(q("[data-fade]"), { autoAlpha: 0, y: 22 });
        gsap.set(q("[data-rule]"), { scaleX: 0, transformOrigin: "0 50%" });
        gsap.set(q("[data-marquee-wrap]"), { yPercent: 100 });

        const counter = q("[data-counter]")[0];
        const word = q("[data-word]")[0];
        const bar = q("[data-bar]")[0];
        const state = { p: 0 };
        let lastWord = -1;

        const heroIn = gsap.timeline();
        heroIn
          .to(q("[data-char]"), { yPercent: 0, duration: 1.25, ease: "expo.out", stagger: 0.04 }, 0)
          .to(q("[data-slash]"), { scaleY: 1, duration: 1, ease: "expo.out" }, 0.25)
          .to(q("[data-rule]"), { scaleX: 1, duration: 1.4, ease: "expo.inOut", stagger: 0.12 }, 0.35)
          .to(q("[data-fade]"), { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.09 }, 0.55)
          .to(q("[data-marquee-wrap]"), { yPercent: 0, duration: 1.1, ease: "expo.out" }, 0.7);
        q("[data-count]").forEach((el) => {
          const end = Number((el as HTMLElement).dataset.count);
          const o = { v: 0 };
          heroIn.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => { el.textContent = String(Math.round(o.v)); } }, 0.8);
        });
        heroIn.pause();

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onComplete: () => {
            loader.style.display = "none";
            html.style.overflow = "";
          },
        });
        tl.from(q("[data-loader-ui] > *"), { autoAlpha: 0, y: 18, duration: 0.5, stagger: 0.08, ease: "power3.out" }, 0)
          .to(
            state,
            {
              p: 100,
              duration: 2.3,
              ease: "power2.inOut",
              onUpdate: () => {
                const p = Math.round(state.p);
                counter.textContent = pad(p);
                gsap.set(bar, { scaleX: state.p / 100 });
                const w = Math.min(WORDS.length - 1, Math.floor((state.p / 100) * WORDS.length));
                if (w !== lastWord) {
                  lastWord = w;
                  word.textContent = WORDS[w];
                  gsap.fromTo(word, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.25, ease: "power3.out", overwrite: true });
                }
              },
            },
            0.2,
          )
          .to(q("[data-loader-ui]"), { yPercent: -10, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, ">0.15")
          .to(q("[data-strip]"), { yPercent: -101, duration: 1.05, ease: "expo.inOut", stagger: { each: 0.08, from: "center" } }, "<0.1")
          .add(() => { heroIn.play(); }, "<0.45");

        // Endless background marquee of the vibes.
        const marquee = gsap.to(q("[data-marquee]"), { xPercent: -50, duration: 38, ease: "none", repeat: -1 });

        return () => {
          html.style.overflow = "";
          marquee.kill();
          tl.kill();
          heroIn.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <header id="hero" ref={root} className="relative flex min-h-[calc(100svh-3rem)] flex-col justify-between overflow-hidden bg-vermilion text-paper">
      {/* Intro loader: sits above the nav until the shutters open */}
      <div data-loader aria-hidden="true" className="fixed inset-0 z-[80] text-paper">
        <div className="absolute inset-0">
          {Array.from({ length: STRIPS }).map((_, i) => (
            <div key={i} data-strip className="absolute top-0 h-full bg-ink" style={{ left: `${(i * 100) / STRIPS}%`, width: `calc(${100 / STRIPS}% + 1px)` }} />
          ))}
        </div>
        <div data-loader-ui className="relative flex h-full flex-col justify-between p-5 lg:p-10">
          <p className="stamp flex justify-between gap-x-6">
            <span>ARCHIVE // ORACLE</span>
            <span>{payload.seasons.map((s) => SEASON_LABEL[s.id]).join(" · ")}</span>
          </p>
          <p className="font-display-tight text-[clamp(2.2rem,7vw,6rem)] italic">
            <span className="inline-block overflow-hidden align-bottom"><span data-word className="inline-block text-vermilion">{WORDS[0]}</span></span>
          </p>
          <div>
            <div className="flex items-end justify-between gap-6">
              <p data-counter className="font-display-tight text-[clamp(6rem,26vw,24rem)] leading-[0.8]">000</p>
              <p className="stamp mb-2 max-w-[18ch] text-right">Reading the runways, the fabric fairs and the shops</p>
            </div>
            <div className="mt-5 h-px bg-paper/20"><div data-bar className="h-px origin-left scale-x-0 bg-vermilion" /></div>
          </div>
        </div>
      </div>

      <p className="stamp flex flex-wrap justify-between gap-x-6 p-5 lg:px-10 lg:pt-10">
        <span data-fade>ARCHIVE // ORACLE</span>
        <span data-fade>{payload.seasons.map((s) => SEASON_LABEL[s.id]).join(" · ")}</span>
        <span data-fade>{payload.generatedAt}</span>
      </p>

      <div className="px-5 lg:px-10">
        <h1 className="font-display-tight text-[clamp(3.6rem,min(16vw,24svh),15rem)]" aria-label="Archive // Oracle">
          <span aria-hidden="true" className="block"><Chars text="Archive" /></span>
          <span aria-hidden="true" className="block">
            <span data-slash className="inline-block italic"><span className="inline-block">{"//"}</span></span>{" "}
            <Chars text="Oracle" />
          </span>
        </h1>
        <div data-rule className="mt-6 h-px bg-paper/70" />
        <div className="mt-8 grid gap-x-12 gap-y-6 lg:grid-cols-12">
          <p data-fade className="max-w-[40ch] text-[19px] leading-snug lg:col-span-5">
            We forecast what people will wear next, from streetwear to everyday basics to outdoor gear, and we show the evidence behind every call. Then we show you how to wear it.
          </p>
          <div className="lg:col-span-5 lg:col-start-8">
            <p data-fade className="max-w-[40ch] text-[16px] leading-snug">
              Every forecast says how sure we are and who says so. You can check each source yourself.
            </p>
            <div data-fade className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href="#forecasts" className="bg-paper px-4 py-2.5 text-[15px] font-medium text-ink hover:bg-ink hover:text-paper">See the forecast ↓</a>
              <a href="#who-we-are" className="text-[15px] underline underline-offset-4">Who we are</a>
            </div>
          </div>
        </div>
        <p data-fade className="stamp mt-8 pb-6">
          <span data-count={payload.modules.length}>{payload.modules.length}</span> forecasts · <span data-count={looks}>{looks}</span> looks ·{" "}
          <span data-count={payload.signalCount}>{payload.signalCount}</span> checked sources
        </p>
      </div>

      <div className="overflow-hidden border-t border-paper/30">
        <div data-marquee-wrap>
          <div data-marquee className="flex w-max whitespace-nowrap py-3 font-display-tight text-[clamp(2.4rem,6vw,5rem)]">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center" aria-hidden="true">
                {WORDS.map((w) => (
                  <span key={w} className="mx-6 flex items-center gap-12 [-webkit-text-stroke:1px_var(--bg-paper)] text-transparent">
                    {w} <span className="text-paper">✕</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
