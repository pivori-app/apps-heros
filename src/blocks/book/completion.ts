// Critère « livre terminé » (§5.8) : tous les puzzles complétés ET dernière page débloquée.
// Seuil paramétrable parent (défaut 100 %).
import type { Book, PageSnapshot } from "../../domain/types";

export interface BookProgress {
  puzzlesTotal: number;
  puzzlesCompleted: number;
  pagesUnlocked: number;
  lastPageUnlocked: boolean;
}

export const DEFAULT_COMPLETION_THRESHOLD = 1.0;

export function isBookFinished(p: BookProgress, threshold = DEFAULT_COMPLETION_THRESHOLD): boolean {
  if (p.puzzlesTotal <= 0) return false;
  const ratio = p.puzzlesCompleted / p.puzzlesTotal;
  return ratio >= threshold && p.lastPageUnlocked;
}

/** Snapshot figé (§5.8, ADR-083) : copies, pas de références. */
export function snapshotPages(pages: PageSnapshot[]): PageSnapshot[] {
  return pages.map((p) => ({ ...p })).sort((a, b) => a.ordre - b.ordre);
}

export function markFinished(book: Book, finishedAt: string, pages: PageSnapshot[]): Book {
  if (book.status !== "en_cours") return book; // un livre terminé est immuable
  return { ...book, status: "termine", finishedAt, snapshotPages: snapshotPages(pages) };
}
