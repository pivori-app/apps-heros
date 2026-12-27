import { describe, expect, it } from "vitest";
import { isSolved, shuffled, swapTiles } from "../blocks/puzzle/logic";

describe("puzzle à permutation", () => {
  it("un mélange est une permutation et n'est jamais déjà résolu", () => {
    for (const n of [4, 9]) {
      const o = shuffled(n, () => 0); // rand constant : cas dégénéré
      expect([...o].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i));
      expect(isSolved(o)).toBe(false);
    }
  });
  it("swap échange deux cases sans muter l'original", () => {
    const o = [0, 1, 2];
    expect(swapTiles(o, 0, 2)).toEqual([2, 1, 0]);
    expect(o).toEqual([0, 1, 2]);
    expect(swapTiles(o, 1, 1)).toBe(o);
  });
  it("toute configuration se résout par échanges successifs", () => {
    let o = shuffled(9, () => 0.37);
    for (let pos = 0; pos < 9; pos++) {
      const want = o.indexOf(pos);
      o = swapTiles(o, pos, want);
    }
    expect(isSolved(o)).toBe(true);
  });
});
