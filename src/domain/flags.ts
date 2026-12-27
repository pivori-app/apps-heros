// Feature flags parentaux (§3.1, AC3, AC6, AC9). F19 est structurel et non désactivable.

export interface ParentFlags {
  /** F16 — livre personnalisé. */
  livrePersonnalise: boolean;
  /** F17 — micro-défis post-défi. */
  microDefis: boolean;
  /** F17 sous-catégorie socio-émotionnelle : opt-in explicite, désactivée par défaut. */
  microDefisSocioEmotionnel: boolean;
  /** F18 — Bibliothèque. */
  bibliotheque: boolean;
  /** F14 — petites blagues (age-gated 6+). */
  blagues: boolean;
  /** §4.2 — suspension du hard stop pour la session (journalisé). */
  hardStopSuspendu: boolean;
}

export const DEFAULT_PARENT_FLAGS: Readonly<ParentFlags> = Object.freeze({
  livrePersonnalise: true,
  microDefis: true,
  microDefisSocioEmotionnel: false,
  bibliotheque: true,
  blagues: true,
  hardStopSuspendu: false,
});

export type FlagKey = keyof ParentFlags;
