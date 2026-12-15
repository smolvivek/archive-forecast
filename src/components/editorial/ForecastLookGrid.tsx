"use client";

import { genreLabel } from "@/lib/plain";
import { useState } from "react";
import Image from "next/image";
import type { ForecastLook, TrendForecastModule } from "@/types/forecast";
import { BLUR } from "./Plate";

interface PhotoProps {
  look: ForecastLook;
  onOpen: () => void;
}

function LookPhoto({ look, onOpen }: PhotoProps) {
  const [pins, setPins] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const ratio = look.width / look.height;
  return (
    <figure
      className="look-photo relative w-full"
      style={{ maxWidth: `calc(86vh * ${ratio.toFixed(4)})` }}
      data-pins={pins ? "on" : undefined}
    >
      <div
        className="relative w-full overflow-hidden bg-paper-alt"
        style={{ aspectRatio: `${look.width} / ${look.height}` }}
        data-photo
        onClick={() => setPins((p) => !p)}
      >
        <Image
          src={look.heroImageUrl}
          alt={look.title}
          fill
          sizes="(min-width:1024px) 42vw, 100vw"
          placeholder="blur"
          blurDataURL={BLUR}
          className="object-cover"
          data-photo-img
        />
        <div className="stamp pointer-events-none absolute left-0 top-0 flex max-w-full flex-wrap gap-1 p-2">
          {look.genres.map((g) => (
            <span key={g} className="bg-paper px-1.5 py-0.5 text-ink">{genreLabel(g)}</span>
          ))}
        </div>
        {look.hotspots.map((h) => (
          <button
            key={h.number}
            type="button"
            className="pin absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-vermilion bg-paper font-mono text-[12px] text-vermilion"
            style={{ left: `${h.xPercent}%`, top: `${h.yPercent}%` }}
            aria-label={`${h.number}. ${h.itemName}`}
            aria-expanded={open === h.number}
            onClick={(e) => {
              e.stopPropagation();
              setPins(true);
              setOpen((o) => (o === h.number ? null : h.number));
            }}
          >
            {h.number}
            <span className="pin-label stamp absolute left-9 top-1/2 w-44 -translate-y-1/2 border border-ink bg-paper px-2 py-1 text-left text-ink">
              {h.number}. {h.itemName}
            </span>
          </button>
        ))}
      </div>
      <figcaption className="mt-3 flex items-start justify-between gap-4">
        <div>
          <p className="font-display-tight text-2xl leading-tight">{look.caption ?? look.title}</p>
          <p className="mt-1 text-[13px] text-ink-soft">Photo: {look.photographerCredit}</p>
        </div>
        <button type="button" className="shrink-0 border-b border-ink pb-0.5 text-[14px] font-medium hover:text-vermilion" onClick={onOpen}>
          See the outfit ↗
        </button>
      </figcaption>
    </figure>
  );
}

interface Props {
  module: TrendForecastModule;
  visibleIds: Set<string>;
  onOpenLook: (look: ForecastLook) => void;
}

/** Asymmetric spread: first look flush left, second offset down on the right. */
export default function ForecastLookGrid({ module: m, visibleIds, onOpenLook }: Props) {
  return (
    <div className="grid-editorial items-start gap-y-12 pb-24 pt-2">
      {m.looks.map((look, i) => (
        <div
          key={look.id}
          data-flip={look.id}
          className={`${visibleIds.has(look.id) ? "" : "is-hidden"} ${i % 2 === 0 ? "lg:!col-start-1 lg:!col-span-6" : "lg:!col-start-8 lg:!col-span-5 lg:mt-40"}`}
        >
          <LookPhoto look={look} onOpen={() => onOpenLook(look)} />
        </div>
      ))}
    </div>
  );
}
