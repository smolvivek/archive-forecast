"use client";

import { SEASON_LABEL, genreLabel } from "@/lib/plain";
import type { Audience, Horizon, MetroGenreTag, SeasonDef, SeasonId } from "@/types/forecast";

export interface Filters {
  genre: MetroGenreTag | "ALL";
  season: SeasonId | "ALL";
  horizon: Horizon | "PRIMARY";
  audience: Audience | "ALL";
}

const GENRES: MetroGenreTag[] = ["STREETWEAR", "EVERYDAY WEAR", "OUTDOOR & UTILITY", "AIRPORT FASHION", "GYM & RECOVERY", "WORK & CAFE", "NIGHT OUT", "WEEKEND STREET"];
const HORIZONS: { id: Horizon | "PRIMARY"; label: string }[] = [
  { id: "PRIMARY", label: "Best fit" }, { id: "6M", label: "Next 6 months" }, { id: "12M", label: "Next year" }, { id: "24M", label: "2 years" }, { id: "36M_PLUS", label: "3+ years" },
];

interface Props {
  filters: Filters;
  seasons: SeasonDef[];
  genreCounts: Record<string, number>;
  seasonCounts: Record<string, number>;
  onChange: (patch: Partial<Filters>) => void;
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex shrink-0 flex-nowrap items-baseline gap-x-5 lg:flex-wrap lg:gap-y-1">
      <span className="stamp text-ink-soft">{label}</span>
      {children}
    </div>
  );
}

/** Sticky, square-cornered filter strip: context genre, season, horizon, audience. */
export default function GenreFilterBar({ filters, seasons, genreCounts, seasonCounts, onChange }: Props) {
  return (
    <div id="explore" className="sticky top-12 z-40 scroll-mt-12 border-y border-[var(--rule-hairline)] bg-paper/95 backdrop-blur-sm" role="region" aria-label="Filters">
      <div className="grid-editorial gap-y-2 py-3">
        <div className="col-full flex min-w-0 flex-col gap-y-1 lg:gap-y-2">
          <div className="-mx-1 flex overflow-x-auto px-1 lg:overflow-visible">
          <Group label="Explore by vibe">
            <button type="button" className="filter-btn" aria-pressed={filters.genre === "ALL"} onClick={() => onChange({ genre: "ALL" })}>All</button>
            {GENRES.map((g) => (
              <button key={g} type="button" className="filter-btn" aria-pressed={filters.genre === g} disabled={!genreCounts[g]} onClick={() => onChange({ genre: g })} title={genreCounts[g] ? undefined : "No photos for this vibe yet. Drop shots into public/images/looks."}>
                {genreLabel(g)} <span className="text-ink-soft">{genreCounts[g] ?? 0}</span>
              </button>
            ))}
          </Group>
          </div>
          <div className="-mx-1 flex gap-x-10 overflow-x-auto px-1 lg:flex-wrap lg:gap-y-2 lg:overflow-visible">
            <Group label="Which season">
              <button type="button" className="filter-btn" aria-pressed={filters.season === "ALL"} onClick={() => onChange({ season: "ALL" })}>All</button>
              {seasons.map((s) => (
                <button key={s.id} type="button" className="filter-btn" aria-pressed={filters.season === s.id} onClick={() => onChange({ season: s.id })}>
                  {SEASON_LABEL[s.id]} <span className="text-ink-soft">{seasonCounts[s.id] ?? 0}</span>
                </button>
              ))}
            </Group>
            <Group label="How far ahead">
              {HORIZONS.map((h) => (
                <button key={h.id} type="button" className="filter-btn" aria-pressed={filters.horizon === h.id} onClick={() => onChange({ horizon: h.id })}>{h.label}</button>
              ))}
            </Group>
            <Group label="Showing">
              {(["ALL", "WOMEN", "MEN"] as const).map((a) => (
                <button key={a} type="button" className="filter-btn" aria-pressed={filters.audience === a} onClick={() => onChange({ audience: a })}>{a === "ALL" ? "Everyone" : a === "WOMEN" ? "Womenswear" : "Menswear"}</button>
              ))}
            </Group>
          </div>
        </div>
      </div>
    </div>
  );
}
