// Bandes d'âge, familles de style et registres narratifs (cahier des charges §2.2, IN-10).

export const BANDS = ["3-5", "6-8", "9-11", "12-14"] as const;
export type Band = (typeof BANDS)[number];

export type StyleFamily = "S1" | "S2" | "S3" | "S4";
export type Registre = "L1" | "L2";

export interface BandProfile {
  band: Band;
  famille: StyleFamily;
  registre: Registre;
  /** Temps d'écran par défaut en minutes (§4.2). */
  screenTimeDefaultMin: number;
  /** Longueur max de texte par page (§5.2 / §5.8, indicatif). */
  pageSentencesMax: number;
}

export const BAND_PROFILES: Record<Band, BandProfile> = {
  "3-5": { band: "3-5", famille: "S1", registre: "L1", screenTimeDefaultMin: 10, pageSentencesMax: 1 },
  "6-8": { band: "6-8", famille: "S2", registre: "L1", screenTimeDefaultMin: 15, pageSentencesMax: 3 },
  "9-11": { band: "9-11", famille: "S3", registre: "L2", screenTimeDefaultMin: 20, pageSentencesMax: 5 },
  "12-14": { band: "12-14", famille: "S4", registre: "L2", screenTimeDefaultMin: 20, pageSentencesMax: 5 },
};

export function isBand(value: unknown): value is Band {
  return typeof value === "string" && (BANDS as readonly string[]).includes(value);
}

export function profileForBand(band: Band): BandProfile {
  return BAND_PROFILES[band];
}
