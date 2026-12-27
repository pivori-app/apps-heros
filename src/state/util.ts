export const nowIso = (): string => new Date().toISOString();

/** Clé de jour locale (AAAA-MM-JJ), utilisée pour le temps d'écran. */
export const todayKey = (): string => new Date().toLocaleDateString("fr-CA");

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
