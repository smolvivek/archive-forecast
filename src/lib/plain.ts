import type { CitationSourceType, Horizon, HorizonScore, LifecycleStage, SeasonId } from "@/types/forecast";
import plainReceipts from "@data/plain/receipts.json";
import authorities from "@data/plain/authorities.json";
import wornBy from "@data/plain/worn_by.json";

export const HORIZON_LABEL: Record<Horizon, string> = {
  "6M": "Next 6 months",
  "12M": "Next year",
  "24M": "2 years out",
  "36M_PLUS": "3+ years out",
};

export const STAGE_PLAIN: Record<LifecycleStage, string> = {
  EMERGENT: "Just starting",
  RISING: "Gaining speed",
  PEAK: "At its height",
  DECLINING: "Cooling off",
  INSUFFICIENT: "Not enough evidence",
};

export const SEASON_LABEL: Record<SeasonId, string> = {
  SS27: "Spring/Summer 2027",
  "FW27-28": "Fall/Winter 2027–28",
  SS28: "Spring/Summer 2028",
};

export const STATUS_PLAIN = {
  RUNWAY_OBSERVED: "Already on the runways: Spring/Summer 2027",
  FORECAST_PRE_RUNWAY: "Early call: those runway shows happen in 2027",
} as const;

export const AUDIENCE_PLAIN = { MEN: "Menswear", WOMEN: "Womenswear", ALL: "For everyone" } as const;

export const SOURCE_PLAIN: Record<CitationSourceType, string> = {
  RUNWAY_DATA: "Runway counts",
  TEXTILE_MILL: "Fabric makers",
  DESIGNER_INTENT: "Designers",
  RETAIL_TELEMETRY: "Shopping data",
  SEARCH_VELOCITY: "Search trends",
  EDITORIAL: "Fashion press",
};

/** Spell out season codes and museum abbreviations anywhere we show our own prose (never quotes). */
export function plainText(t: string): string {
  return t
    .replace(/\bFW27[-\/]28\b/g, "Fall/Winter 2027–28")
    .replace(/\bFW27\b/g, "Fall/Winter 2027")
    .replace(/\bSS27\b/g, "Spring/Summer 2027")
    .replace(/\bSS28\b/g, "Spring/Summer 2028")
    .replace(/\bV&A\b/g, "Victoria and Albert Museum")
    .replace(/\bAcc\. /g, "Catalogue no. ")
    .replace(/\bT-Fashion\b/g, "T-Fashion");
}

export function plainReceipt(id: string): string | undefined {
  return (plainReceipts as Record<string, string>)[id];
}

/** Evidence strength in words, from the engine's 0-1 confidence. */
export function sureness(c: number): { label: string; dots: number; blurb: string } {
  if (c >= 0.75) return { label: "Strong evidence", dots: 3, blurb: "Several different kinds of source point the same way." };
  if (c >= 0.5) return { label: "Good evidence", dots: 2, blurb: "More than one source agrees, but the picture isn’t complete." };
  return { label: "Early signs", dots: 1, blurb: "A few sources so far. We’ll update as more arrive." };
}

export const CATEGORY_PLAIN: Record<string, string> = {
  COLOR: "Colour",
  FABRIC: "Fabric",
  SILHOUETTE: "Shape",
  PRINT: "Print",
  STYLING: "Styling",
};

/** One readable sentence: the stage in words, plus how sure we are. */
export function scoreSentence(s: HorizonScore, horizon: Horizon): string {
  if (s.momentum === null) return `${HORIZON_LABEL[horizon]}: too early to call, there isn’t enough evidence yet.`;
  return `${HORIZON_LABEL[horizon]}: ${STAGE_PLAIN[s.stage].toLowerCase()}. ${sureness(s.confidence).label}.`;
}

export interface Authority { name: string; tier: "authority" | "supporting"; credential: string }

/** Who is speaking, and why they would know. Unlisted outlets are honestly labelled as unverified press. */
export function authorityOf(sourceName: string): Authority {
  const key = sourceName.split(/ — /)[0];
  const hit = (authorities as Record<string, Authority>)[key];
  return hit ?? { name: key, tier: "supporting", credential: "Fashion press. We haven’t independently verified this outlet’s standing." };
}

export function backedBy(receipts: { sourceName: string }[]): { names: string[]; authorities: number; supporting: number } {
  const seen = new Map<string, Authority>();
  for (const r of receipts) { const a = authorityOf(r.sourceName); if (!seen.has(a.name)) seen.set(a.name, a); }
  const all = [...seen.values()];
  return { names: all.filter((a) => a.tier === "authority").map((a) => a.name), authorities: all.filter((a) => a.tier === "authority").length, supporting: all.filter((a) => a.tier === "supporting").length };
}

export interface WornBy { who: string; role: string; what: string; when: string }
export function wornByOf(id: string): WornBy | undefined {
  return (wornBy as Record<string, WornBy>)[id];
}

const GENRE_LABEL: Record<string, string> = {
  STREETWEAR: "Streetwear", "EVERYDAY WEAR": "Everyday wear", "OUTDOOR & UTILITY": "Outdoor & utility", "AIRPORT FASHION": "Airport",
  "GYM & RECOVERY": "Gym & recovery", "WORK & CAFE": "Work & café", "NIGHT OUT": "Night out", "WEEKEND STREET": "Weekend",
};
export const genreLabel = (g: string) => GENRE_LABEL[g] ?? g;
