import { describe, expect, it } from "vitest";
import { assemblePage, FALLBACK_TEXT, type Fragment } from "../blocks/book/assemble";
import { isBookFinished, markFinished } from "../blocks/book/completion";
import type { Book } from "../domain/types";

const frag = (over: Partial<Fragment>): Fragment => ({
  fragmentId: "f", kind: "ouverture", themeId: "aventure", band: "6-8", registre: "L1",
  puzzleId: null, texte: "t", ...over,
});

const table = {
  fragments: [
    frag({ fragmentId: "o1", kind: "ouverture", texte: "Il était une fois." }),
    frag({ fragmentId: "a1", kind: "action", puzzleId: "p1", texte: "Tu assembles le pont." }),
    frag({ fragmentId: "t1", kind: "transition", texte: "Le chemin continue." }),
    // fragment L2 : ne doit jamais être assemblé dans une page L1 (ADR-086)
    frag({ fragmentId: "o-l2", kind: "ouverture", registre: "L2", texte: "CASE 1" }),
  ],
};

const spec = { themeId: "aventure", band: "6-8" as const, registre: "L1" as const, puzzleId: "p1", puzzleIndex: 0, pageId: "pg1" };

describe("assemblage déterministe (F16, §6.6)", () => {
  it("assemble ouverture + action + transition", () => {
    const r = assemblePage(spec, table);
    expect(r.usedFallback).toBe(false);
    expect(r.texte).toBe("Il était une fois. Tu assembles le pont. Le chemin continue.");
    expect(r.page.fragments).toEqual(["o1", "a1", "t1"]);
  });
  it("est déterministe : même entrée, même sortie", () => {
    expect(assemblePage(spec, table).texte).toBe(assemblePage(spec, table).texte);
  });
  it("ne mélange jamais L1 et L2 (ADR-086)", () => {
    const r = assemblePage({ ...spec, registre: "L2" }, table);
    expect(r.usedFallback).toBe(true);
    expect(r.texte).toBe(FALLBACK_TEXT["6-8"]);
  });
  it("utilise le fallback si un fragment manque", () => {
    const r = assemblePage({ ...spec, puzzleId: "inconnu" }, table);
    expect(r.usedFallback).toBe(true);
    expect(r.page.fragments[1]).toBe("fallback");
  });
});

describe("livre terminé (§5.8, ADR-083)", () => {
  const base: Book = {
    bookId: "b1", profilId: "p1", themeId: "aventure", band: "6-8", status: "en_cours",
    startedAt: "2026-01-01T00:00:00Z", finishedAt: null, snapshotPages: [], cover: null,
    readCount: 0, lastReadAt: null,
  };
  it("critère : 100 % des puzzles ET dernière page débloquée", () => {
    expect(isBookFinished({ puzzlesTotal: 4, puzzlesCompleted: 4, pagesUnlocked: 4, lastPageUnlocked: true })).toBe(true);
    expect(isBookFinished({ puzzlesTotal: 4, puzzlesCompleted: 3, pagesUnlocked: 3, lastPageUnlocked: false })).toBe(false);
    expect(isBookFinished({ puzzlesTotal: 4, puzzlesCompleted: 4, pagesUnlocked: 3, lastPageUnlocked: false })).toBe(false);
  });
  it("un livre terminé est figé et immuable", () => {
    const done = markFinished(base, "2026-02-01T00:00:00Z", [{ pageId: "x", ordre: 1, texte: "a", illustrationRef: "i", ttsRef: null, unlockedAt: "2026-01-02T00:00:00Z" }]);
    expect(done.status).toBe("termine");
    expect(markFinished(done, "2026-03-01T00:00:00Z", [])).toBe(done);
  });
});
