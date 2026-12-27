import { describe, expect, it } from "vitest";
import { pointsFor, reportLater, selectMicroDefi } from "../blocks/micro-defis/select";
import { DEFAULT_PARENT_FLAGS } from "../domain/flags";
import type { MicroDefi } from "../domain/types";

const cat: MicroDefi[] = [
  { defiId: "m1", band: "6-8", sousType: "math", themeId: "*", texte: "Compte 5 pas.", alternativeScolaire: null, points: 5, validationRequise: "enfant", actifParDefaut: true },
  { defiId: "m2", band: "6-8", sousType: "socio_emotionnel", themeId: "*", texte: "Dis merci.", alternativeScolaire: "Dessine un cœur.", points: 0, validationRequise: "enfant", actifParDefaut: true },
];

describe("micro-défis (F17, IN-5)", () => {
  it("socio-émotionnel exclu par défaut (opt-in parent)", () => {
    const d = selectMicroDefi(cat, { band: "6-8", themeId: "aventure", flags: DEFAULT_PARENT_FLAGS, seriesIndex: 0, alreadyDone: new Set() });
    expect(d?.defiId).toBe("m1");
  });
  it("socio-émotionnel proposé uniquement si opt-in", () => {
    const flags = { ...DEFAULT_PARENT_FLAGS, microDefisSocioEmotionnel: true };
    const d = selectMicroDefi(cat, { band: "6-8", themeId: "aventure", flags, seriesIndex: 1, alreadyDone: new Set(["m1"]) });
    expect(d?.defiId).toBe("m2");
  });
  it("0 point pour socio-émotionnel", () => {
    expect(pointsFor(cat[1], true)).toBe(0);
    expect(pointsFor(cat[0], true)).toBe(5);
    expect(pointsFor(cat[0], false)).toBe(0);
  });
  it("« Plus tard » sans pénalité ni relance", () => {
    expect(reportLater(cat[0])).toEqual({ status: "plus_tard", penalite: 0, relance: false, bloqueProgression: false });
  });
  it("rien proposé si le flag micro-défis est coupé", () => {
    expect(selectMicroDefi(cat, { band: "6-8", themeId: "aventure", flags: { ...DEFAULT_PARENT_FLAGS, microDefis: false }, seriesIndex: 0, alreadyDone: new Set() })).toBeNull();
  });
});
