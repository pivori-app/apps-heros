// Temps d'écran (§4.2) : options parent, défauts par bande, hard stop.
import { BAND_PROFILES, type Band } from "./bands";

export const SCREEN_TIME_OPTIONS_MIN = [5, 10, 15, 20, 30] as const;

export function defaultScreenTimeMin(band: Band): number {
  return BAND_PROFILES[band].screenTimeDefaultMin;
}

/** Valeur personnalisée acceptée : entier entre 5 et 120 minutes. */
export function isValidCustomScreenTime(minutes: number): boolean {
  return Number.isInteger(minutes) && minutes >= 5 && minutes <= 120;
}

/** Hard stop : fin de l'unité en cours, puis stop doux. Suspendable par le parent. */
export function shouldHardStop(elapsedMin: number, limitMin: number, suspended: boolean): boolean {
  return !suspended && elapsedMin >= limitMin;
}
