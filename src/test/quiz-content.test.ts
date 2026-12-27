import { describe, expect, it } from "vitest";
import { BANDS } from "../domain/bands";
import { MICRO_DEFIS, PUZZLES, PUZZLES_PER_SERIES, THEMES, FRAGMENT_TABLE, quizFor, puzzleGridSize } from "../content/seed";
import { DEFAULT_PARENT_FLAGS } from "../domain/flags";
import { selectMicroDefi } from "../blocks/micro-defis/select";
import { BAND_PROFILES } from "../domain/bands";

describe("contenu provisoire : cohérence structurelle", () => {
  it("8 thèmes × 3 puzzles, chacun avec un quiz à 3 options et une seule bonne réponse", () => {
    expect(THEMES).toHaveLength(8);
    expect(PUZZLES).toHaveLength(8 * PUZZLES_PER_SERIES);
    for (const p of PUZZLES) {
      const q = quizFor(p.id);
      expect(q, p.id).not.toBeNull();
      expect(q!.options).toHaveLength(3);
      expect(new Set(q!.options).size).toBe(3);
      expect(q!.options[q!.correct]).toBeTruthy();
    }
  });
  it("la bonne réponse ne tombe pas toujours au même rang", () => {
    const positions = new Set(PUZZLES.map((p) => quizFor(p.id)!.correct));
    expect(positions.size).toBeGreaterThan(1);
  });
  it("chaque puzzle a un fragment d'action pour chaque bande", () => {
    for (const p of PUZZLES) {
      for (const b of BANDS) {
        const found = FRAGMENT_TABLE.fragments.some((f) => f.kind === "action" && f.puzzleId === p.id && f.band === b);
        expect(found, `${p.id} ${b}`).toBe(true);
      }
    }
  });
  it("les micro-défis socio-émotionnels ont 0 point et une alternative", () => {
    for (const d of MICRO_DEFIS.filter((d) => d.sousType === "socio_emotionnel")) {
      expect(d.points).toBe(0);
      expect(d.alternativeScolaire).toBeTruthy();
    }
  });
  it("chaque bande a au moins un micro-défi proposable avec les réglages par défaut", () => {
    for (const b of BANDS) {
      const d = selectMicroDefi(MICRO_DEFIS, { band: b, themeId: "aventure", flags: DEFAULT_PARENT_FLAGS, seriesIndex: 0, alreadyDone: new Set() });
      expect(d, b).not.toBeNull();
    }
  });
  it("grille 2×2 pour 3–5, 3×3 sinon", () => {
    expect(puzzleGridSize("3-5")).toBe(2);
    expect(puzzleGridSize("12-14")).toBe(3);
    expect(BAND_PROFILES["6-8"].famille).toBe("S2");
  });
});
