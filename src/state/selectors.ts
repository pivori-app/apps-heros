import { PUZZLES, THEMES, puzzlesOfTheme, type PuzzleDef } from "../content/seed";
import type { Book } from "../domain/types";
import type { AppState, ProfileData } from "./model";

export function activeProfile(state: AppState): ProfileData | null {
  return state.activeProfileId ? state.profiles[state.activeProfileId] ?? null : null;
}

export function isFinishedBook(b: Book): boolean {
  return b.status === "termine" || b.status === "archive";
}

export type ThemeState = "verrouille" | "disponible" | "en_cours" | "complete";

/** Ordre linéaire des thèmes : un thème se débloque quand le précédent est terminé. */
export function themeState(p: ProfileData, themeId: string): ThemeState {
  const book = p.books.find((b) => b.themeId === themeId);
  if (book && isFinishedBook(book)) return "complete";
  const idx = THEMES.findIndex((t) => t.id === themeId);
  if (idx > 0) {
    const prev = p.books.find((b) => b.themeId === THEMES[idx - 1].id);
    if (!prev || !isFinishedBook(prev)) return "verrouille";
  }
  return book ? "en_cours" : "disponible";
}

/** Ordre linéaire des puzzles d'une série. */
export function puzzleAvailable(p: ProfileData, def: PuzzleDef): boolean {
  if (def.index === 1) return true;
  return !!p.puzzlesDone[`${def.themeId}-${def.index - 1}`];
}

export type PuzzleStatus = "fait" | "a_faire" | "verrouille";

export function puzzleStatus(p: ProfileData, def: PuzzleDef): PuzzleStatus {
  if (p.puzzlesDone[def.id]) return "fait";
  return puzzleAvailable(p, def) ? "a_faire" : "verrouille";
}

export function themeProgress(p: ProfileData, themeId: string) {
  const defs = puzzlesOfTheme(themeId);
  return {
    done: defs.filter((d) => p.puzzlesDone[d.id]).length,
    total: defs.length,
    pagesUnlocked: (p.pages[themeId] ?? []).length,
    pagesTotal: defs.length,
  };
}

export function totalPuzzlesDone(p: ProfileData): number {
  return Object.keys(p.puzzlesDone).length;
}

/** Hard stop (§4.2) : temps d'écran du jour atteint et non suspendu par le parent. */
export function hardStopDue(p: ProfileData, day: string): boolean {
  if (p.flags.hardStopSuspendu) return false;
  return (p.usedSecByDay[day] ?? 0) >= p.screenTimeLimitMin * 60;
}

export function lastPuzzleOfTheme(themeId: string): PuzzleDef | undefined {
  return PUZZLES.filter((p) => p.themeId === themeId).pop();
}

