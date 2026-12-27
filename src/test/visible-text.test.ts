import { afterEach, describe, expect, it, vi } from "vitest";
import { visibleText } from "../ui/common";

describe("marqueur provisoire", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("masqué en production", () => {
    vi.stubEnv("DEV", false);
    expect(visibleText("[PROVISOIRE] Une page.")).toBe("Une page.");
  });
  it("retire chaque occurrence (un livre assemble plusieurs fragments)", () => {
    vi.stubEnv("DEV", false);
    expect(visibleText("[PROVISOIRE] A. [PROVISOIRE] B.")).toBe("A. B.");
  });
  it("visible en développement", () => {
    vi.stubEnv("DEV", true);
    expect(visibleText("[PROVISOIRE] Une page.")).toBe("[PROVISOIRE] Une page.");
  });
});
