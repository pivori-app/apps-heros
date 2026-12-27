import { describe, expect, it } from "vitest";
import { BAND_PROFILES, BANDS } from "../domain/bands";
import { DEFAULT_PARENT_FLAGS } from "../domain/flags";
import { isValidPseudo } from "../domain/pseudo";
import { defaultScreenTimeMin, isValidCustomScreenTime, shouldHardStop } from "../domain/screenTime";

describe("bandes et styles (AC1, IN-10)", () => {
  it("définit 4 bandes avec une famille de style et un registre", () => {
    expect(BANDS).toHaveLength(4);
    expect(BANDS.map((b) => BAND_PROFILES[b].famille)).toEqual(["S1", "S2", "S3", "S4"]);
    expect(BAND_PROFILES["3-5"].registre).toBe("L1");
    expect(BAND_PROFILES["9-11"].registre).toBe("L2");
  });
  it("applique les temps d'écran par défaut (§4.2)", () => {
    expect([3, 6, 9, 12].map((_, i) => defaultScreenTimeMin(BANDS[i]))).toEqual([10, 15, 20, 20]);
  });
});

describe("flags parent (AC3, AC6)", () => {
  it("micro-défis socio-émotionnels désactivés par défaut (F17, §5.6)", () => {
    expect(DEFAULT_PARENT_FLAGS.microDefisSocioEmotionnel).toBe(false);
  });
});

describe("pseudo (§8.2)", () => {
  it("accepte les pseudos conformes et rejette le reste", () => {
    expect(isValidPseudo("Léa")).toBe(false); // accent non autorisé par la regex
    expect(isValidPseudo("Lea_42")).toBe(true);
    expect(isValidPseudo("a")).toBe(false);
    expect(isValidPseudo("a".repeat(21))).toBe(false);
    expect(isValidPseudo("<script>")).toBe(false);
  });
});

describe("temps d'écran", () => {
  it("valide les valeurs personnalisées", () => {
    expect(isValidCustomScreenTime(12)).toBe(true);
    expect(isValidCustomScreenTime(2)).toBe(false);
    expect(isValidCustomScreenTime(12.5)).toBe(false);
  });
  it("hard stop suspendable par le parent", () => {
    expect(shouldHardStop(10, 10, false)).toBe(true);
    expect(shouldHardStop(10, 10, true)).toBe(false);
  });
});
