import { describe, expect, it } from "vitest";
import { archiveBook, canChildDelete, sortShelf, visibleFor } from "../blocks/bibliotheque";
import type { Book } from "../domain/types";

const mk = (id: string, status: Book["status"], finishedAt: string | null, themeId = "aventure"): Book => ({
  bookId: id, profilId: "p", themeId, band: "6-8", status, startedAt: "2026-01-01T00:00:00Z",
  finishedAt, snapshotPages: [], cover: null, readCount: 0, lastReadAt: null,
});

describe("Bibliothèque (F18, IN-6..IN-8)", () => {
  const books = [mk("a", "termine", "2026-02-01T00:00:00Z"), mk("b", "termine", "2026-03-01T00:00:00Z"), mk("c", "en_cours", null), mk("d", "archive", "2026-01-01T00:00:00Z")];
  it("n'affiche que les livres terminés, tri par date de fin décroissante", () => {
    expect(sortShelf(books).map((b) => b.bookId)).toEqual(["b", "a"]);
  });
  it("archivés masqués côté enfant, visibles côté parent", () => {
    expect(visibleFor(books, "enfant").some((b) => b.bookId === "d")).toBe(false);
    expect(visibleFor(books, "parent").some((b) => b.bookId === "d")).toBe(true);
  });
  it("seul le parent archive un livre terminé", () => {
    expect(() => archiveBook(books[0], "enfant")).toThrow();
    expect(archiveBook(books[0], "parent").status).toBe("archive");
  });
  it("l'enfant ne peut pas supprimer un livre terminé", () => {
    expect(canChildDelete(books[0])).toBe(false);
  });
});
