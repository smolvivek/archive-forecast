export type MetroGenreTag =
  | 'STREETWEAR'
  | 'EVERYDAY WEAR'
  | 'OUTDOOR & UTILITY'
  | 'AIRPORT FASHION'
  | 'GYM & RECOVERY'
  | 'WORK & CAFE'
  | 'NIGHT OUT'
  | 'WEEKEND STREET';

export type CitationSourceType =
  | 'RUNWAY_DATA'
  | 'TEXTILE_MILL'
  | 'DESIGNER_INTENT'
  | 'RETAIL_TELEMETRY'
  | 'SEARCH_VELOCITY'
  | 'EDITORIAL';

export type Horizon = '6M' | '12M' | '24M' | '36M_PLUS';
export type SeasonId = 'SS27' | 'FW27-28' | 'SS28';
export type Audience = 'WOMEN' | 'MEN' | 'ALL';
export type AttributeCategory = 'PRINT' | 'SILHOUETTE' | 'FABRIC' | 'COLOR' | 'STYLING';
export type LifecycleStage = 'EMERGENT' | 'RISING' | 'PEAK' | 'DECLINING' | 'INSUFFICIENT';

export interface CitationReceipt {
  id: string;
  type: CitationSourceType;
  sourceName: string;
  referenceCode: string;     // e.g. "T-Fashion Runway Index · SS27 womenswear · 13,267 looks"
  metricOrQuote: string;     // exact stat or verbatim quote, verified against sourceUrl
  sourceUrl: string;
  year: string;
  publishedAt: string | null;
  direction: -1 | 0 | 1;
  deltaPts: number | null;
  levelPct: number | null;
  verification: 'VERIFIED' | 'NOT_FOUND_IN_PAGE_TEXT' | 'UNCHECKED' | string;
}

export interface GarmentHotspot {
  number: string;            // "01", "02", "03"
  itemName: string;
  fabricSpec: string;        // what is visible in the photo; never an invented label spec
  stylingNote: string;
  xPercent: number;          // 0-100
  yPercent: number;          // 0-100
}

export interface ForecastLook {
  id: string;
  lookCode: string;          // "LOOK 01 // NIGHT"
  title: string;
  genres: MetroGenreTag[];
  heroImageUrl: string;      // contemporary photography under /images/looks/
  width: number;
  height: number;
  photographerCredit: string;
  photoSourceUrl: string;
  photographerUrl: string;
  license: string;
  treatment: string;
  caption?: string;          // visible one-line takeaway; `title` stays the literal description (alt text)
  howToCarryIt: string[];    // exactly 3 styling rules
  hotspots: GarmentHotspot[];
}

export interface TriviaDrawer {
  headline: string;
  quickRead: string;
  culturalIcons: string[];
  archivalNote: string;
}

export interface MuseumArtifact {
  title: string;
  date: string;
  accessionNumber: string;
  institution: string;
  imageUrl: string;
  width: number;
  height: number;
  objectUrl: string;
  credit: string;
}

export interface HorizonScore {
  momentum: number | null;   // 0-100, null when evidence is insufficient
  stage: LifecycleStage;
  confidence: number;        // 0-1
  coverage: number;          // share of the horizon's source weight present
}

export interface TrendForecastModule {
  slug: string;
  indexNumber: string;
  attribute: string;
  trendName: string;
  oneLineHook: string;
  category: AttributeCategory;
  audience: Audience;
  seasons: SeasonId[];
  genres: MetroGenreTag[];
  status: 'RUNWAY_OBSERVED' | 'FORECAST_PRE_RUNWAY';
  thesis: string;
  whyPlain?: string;     // 2-3 plain sentences shown in the "Why we think this" drawer
  confidenceScore: string;
  receipts: CitationReceipt[];
  horizons: Record<Horizon, HorizonScore>;
  primaryHorizon: Horizon;
  looks: ForecastLook[];
  triviaDrawer: TriviaDrawer;
  artifact: MuseumArtifact;
}

export interface SeasonDef {
  id: SeasonId;
  label: string;
  runway: [string, string];
  retail: [string, string];
  horizonHint: Horizon;
}

export interface OraclePayload {
  generatedAt: string;
  seasons: SeasonDef[];
  horizons: Horizon[];
  modules: TrendForecastModule[];
  held: { attribute: string; reason: string }[];
  calibration: { PENDING: number; HIT: number; PARTIAL: number; MISS: number; total: number };
  signalCount: number;
}
