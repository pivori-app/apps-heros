// Bloc F18 — Bibliothèque personnelle (IN-6, IN-7, IN-8).
import type { Book } from "../../domain/types";
import type { ParentFlags } from "../../domain/flags";

export type SortMode = "date_fin" | "theme";

/** Tri : date de fin décroissante (défaut) ou thème. Aucun classement entre enfants. */
export function sortShelf(books: readonly Book[], mode: SortMode = "date_fin"): Book[] {
  const done = books.filter((b) => b.status === "termine");
  if (mode === "theme") {
    return [...done].sort((a, b) => a.themeId.localeCompare(b.themeId) || (b.finishedAt ?? "").localeCompare(a.finishedAt ?? ""));
  }
  return [...done].sort((a, b) => (b.finishedAt ?? "").localeCompare(a.finishedAt ?? ""));
}

/** Vue enfant : archivés masqués ; vue parent : tout visible. */
export function visibleFor(books: readonly Book[], role: "enfant" | "parent"): Book[] {
  return role === "parent" ? [...books] : books.filter((b) => b.status !== "archive");
}

/** Bibliothèque masquée côté enfant si le flag parent est désactivé (données conservées). */
export function shelfEnabled(flags: ParentFlags): boolean {
  return flags.bibliotheque;
}

/** IN-8 : seul le parent peut archiver. Renvoie le nouveau livre ou lève une erreur. */
export function archiveBook(book: Book, role: "enfant" | "parent"): Book {
  if (role !== "parent") throw new Error("Seul le parent peut archiver un livre (IN-8).");
  if (book.status !== "termine") throw new Error("Seul un livre terminé peut être archivé.");
  return { ...book, status: "archive" };
}

/** IN-8 : suppression par l'enfant interdite pour un livre terminé. */
export function canChildDelete(book: Book): boolean {
  return book.status !== "termine";
}
