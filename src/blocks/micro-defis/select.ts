// Bloc F17 — sélection déterministe des micro-défis (§5.7, §8.9.2, IN-5).
import type { Band } from "../../domain/bands";
import type { MicroDefi } from "../../domain/types";
import type { ParentFlags } from "../../domain/flags";

export interface SelectOptions {
  band: Band;
  themeId: string;
  flags: ParentFlags;
  /** index de série, pour la rotation round-robin */
  seriesIndex: number;
  /** défis déjà traités (réalisés ou « plus tard ») pour ne pas reproposer en boucle */
  alreadyDone: ReadonlySet<string>;
}

export function selectMicroDefi(catalogue: readonly MicroDefi[], opts: SelectOptions): MicroDefi | null {
  if (!opts.flags.microDefis) return null;
  const eligible = catalogue.filter(
    (d) =>
      d.actifParDefaut &&
      d.band === opts.band &&
      (d.themeId === opts.themeId || d.themeId === "*") &&
      !opts.alreadyDone.has(d.defiId) &&
      (d.sousType !== "socio_emotionnel" || opts.flags.microDefisSocioEmotionnel),
  );
  if (eligible.length === 0) return null;
  return eligible[opts.seriesIndex % eligible.length];
}

/** Points attribuables : 0 pour socio-émotionnel (§5.3, §5.7). */
export function pointsFor(defi: MicroDefi, realise: boolean): number {
  if (!realise || defi.sousType === "socio_emotionnel") return 0;
  return defi.points;
}

export interface LaterOutcome {
  status: "plus_tard";
  penalite: 0;
  relance: false;
  bloqueProgression: false;
}

/** « Plus tard » : aucune pénalité, aucune relance, aucun blocage (IN-5). */
export function reportLater(_defi: MicroDefi): LaterOutcome {
  return { status: "plus_tard", penalite: 0, relance: false, bloqueProgression: false };
}
