import { describe, expect, it } from "vitest";
import { reducer, type Action } from "../state/reducer";
import { initialState, POINTS, type AppState } from "../state/model";
import { activeProfile, hardStopDue, puzzleStatus, themeState, lastPuzzleOfTheme } from "../state/selectors";
import { puzzlesOfTheme, PUZZLES, THEMES } from "../content/seed";

const at = "2026-12-27T10:00:00.000Z";
const run = (s: AppState, ...actions: Action[]) => actions.reduce(reducer, s);

function withChild(band: "3-5" | "6-8" | "9-11" | "12-14" = "6-8"): AppState {
  return run(initialState(), { type: "profile/create", profileId: "p1", pseudo: "Lea_42", band, at });
}

function completeSeries(s: AppState, themeId: string): AppState {
  let cur = s;
  for (const pz of puzzlesOfTheme(themeId)) {
    cur = run(cur,
      { type: "puzzle/complete", themeId, puzzleId: pz.id, at },
      { type: "quiz/answer", puzzleId: pz.id, correct: true },
    );
  }
  return cur;
}

describe("profil", () => {
  it("rejette un pseudo non conforme", () => {
    const s = run(initialState(), { type: "profile/create", profileId: "p1", pseudo: "Léa", band: "6-8", at });
    expect(s.profiles.p1).toBeUndefined();
  });
  it("limite à 4 profils", () => {
    let s = initialState();
    for (let i = 0; i < 6; i++) s = run(s, { type: "profile/create", profileId: `p${i}`, pseudo: `enfant${i}`, band: "6-8", at });
    expect(Object.keys(s.profiles)).toHaveLength(4);
  });
  it("temps d'écran : valeur hors plage ignorée", () => {
    const s = run(withChild(), { type: "profile/setScreenTime", minutes: 2, at });
    expect(activeProfile(s)!.screenTimeLimitMin).toBe(15);
  });
});

describe("progression", () => {
  it("ordre linéaire : puzzle 2 verrouillé tant que le 1 n'est pas fait", () => {
    const s = withChild();
    const p = activeProfile(s)!;
    expect(puzzleStatus(p, puzzlesOfTheme("aventure")[0])).toBe("a_faire");
    expect(puzzleStatus(p, puzzlesOfTheme("aventure")[1])).toBe("verrouille");
    const s2 = run(s, { type: "puzzle/complete", themeId: "aventure", puzzleId: "aventure-2", at });
    expect(activeProfile(s2)!.puzzlesDone["aventure-2"]).toBeUndefined();
  });
  it("chaque puzzle complété donne des points une seule fois et une page", () => {
    let s = run(withChild(), { type: "theme/start", themeId: "aventure", at });
    s = run(s, { type: "puzzle/complete", themeId: "aventure", puzzleId: "aventure-1", at });
    s = run(s, { type: "puzzle/complete", themeId: "aventure", puzzleId: "aventure-1", at });
    const p = activeProfile(s)!;
    expect(p.points).toBe(POINTS.puzzle);
    expect(p.pages.aventure).toHaveLength(1);
    expect(p.puzzlesDone["aventure-1"].completions).toBe(2);
  });
  it("le quiz ne rapporte des points qu'une fois, sur bonne réponse", () => {
    let s = run(withChild(), { type: "puzzle/complete", themeId: "aventure", puzzleId: "aventure-1", at });
    s = run(s, { type: "quiz/answer", puzzleId: "aventure-1", correct: false });
    s = run(s, { type: "quiz/answer", puzzleId: "aventure-1", correct: true });
    s = run(s, { type: "quiz/answer", puzzleId: "aventure-1", correct: true });
    expect(activeProfile(s)!.points).toBe(POINTS.puzzle + POINTS.quiz);
  });
  it("la page est une assemblage de contenu (pas de fallback) pour un puzzle du contenu provisoire", () => {
    const s = run(withChild(), { type: "puzzle/complete", themeId: "aventure", puzzleId: "aventure-1", at });
    const page = activeProfile(s)!.pages.aventure[0];
    expect(page.usedFallback).toBe(false);
    expect(page.texte).toContain("[PROVISOIRE]");
  });
});

describe("livre et thèmes", () => {
  it("terminer une série termine le livre, fige les pages et débloque le thème suivant", () => {
    let s = run(withChild(), { type: "theme/start", themeId: "aventure", at });
    expect(themeState(activeProfile(s)!, "animaux")).toBe("verrouille");
    s = completeSeries(s, "aventure");
    const p = activeProfile(s)!;
    const book = p.books.find((b) => b.themeId === "aventure")!;
    expect(book.status).toBe("termine");
    expect(book.snapshotPages).toHaveLength(3);
    expect(book.cover?.pseudo).toBe("Lea_42");
    expect(themeState(p, "aventure")).toBe("complete");
    expect(themeState(p, "animaux")).toBe("disponible");
  });
  it("un livre terminé est immuable : rejouer ne change ni pages ni statut", () => {
    let s = completeSeries(withChild(), "aventure");
    const before = JSON.stringify(activeProfile(s)!.books);
    s = run(s, { type: "puzzle/complete", themeId: "aventure", puzzleId: "aventure-2", at: "2027-01-01T00:00:00.000Z" });
    expect(JSON.stringify(activeProfile(s)!.books)).toBe(before);
  });
  it("un thème ne peut pas être démarré hors liste", () => {
    const s = run(withChild(), { type: "theme/start", themeId: "inconnu", at });
    expect(activeProfile(s)!.books).toHaveLength(0);
  });
  it("le dernier puzzle est bien celui de l'index 3", () => {
    expect(lastPuzzleOfTheme("mer")?.id).toBe("mer-3");
    expect(THEMES.length * 3).toBe(PUZZLES.length);
  });
});

describe("bibliothèque et archivage (IN-7, IN-8)", () => {
  it("un livre terminé est archivé uniquement par le parent et reste dans le total", () => {
    let s = completeSeries(withChild(), "aventure");
    s = run(s, { type: "book/archive", bookId: "p1:aventure", at });
    expect(activeProfile(s)!.books[0].status).toBe("archive");
  });
  it("un livre en cours ne peut pas être archivé", () => {
    let s = run(withChild(), { type: "theme/start", themeId: "aventure", at });
    s = run(s, { type: "book/archive", bookId: "p1:aventure", at });
    expect(activeProfile(s)!.books[0].status).toBe("en_cours");
  });
});

describe("micro-défis et « Plus tard » (IN-5)", () => {
  it("« Plus tard » ne rapporte aucun point et ne bloque rien", () => {
    const s = run(withChild("6-8"), { type: "microdefi/later", defiId: "md-6-8-math-1", at });
    const p = activeProfile(s)!;
    expect(p.points).toBe(0);
    expect(p.microDefis["md-6-8-math-1"].realise).toBe(false);
    expect(p.puzzlesDone).toEqual({});
  });
  it("micro-défi cognitif réalisé : points ; socio-émotionnel : 0 point", () => {
    let s = run(withChild("6-8"), { type: "microdefi/done", defiId: "md-6-8-math-1", realise: true, at });
    expect(activeProfile(s)!.points).toBe(5);
    s = run(s, { type: "microdefi/done", defiId: "md-6-8-soc-1", realise: true, at });
    expect(activeProfile(s)!.points).toBe(5);
  });
});

describe("temps d'écran et hard stop", () => {
  it("hard stop dès que la limite du jour est atteinte, suspendable par le parent", () => {
    let s = withChild("3-5"); // 10 min par défaut
    const day = "2026-12-27";
    s = run(s, { type: "time/add", seconds: 600, day });
    expect(hardStopDue(activeProfile(s)!, day)).toBe(true);
    s = run(s, { type: "profile/setFlags", flags: { hardStopSuspendu: true }, at });
    expect(hardStopDue(activeProfile(s)!, day)).toBe(false);
    expect(activeProfile(s)!.events.some((e) => e.type === "hard-stop/suspendu")).toBe(true);
  });
});
