import { describe, expect, it } from "vitest";
import { loadState, saveState, STORAGE_KEY, type KeyValueStorage } from "../state/storage";
import { initialState } from "../state/model";
import { reducer } from "../state/reducer";

function memory(): KeyValueStorage & { raw: Map<string, string> } {
  const raw = new Map<string, string>();
  return { raw, getItem: (k) => raw.get(k) ?? null, setItem: (k, v) => void raw.set(k, v) };
}

describe("persistance locale", () => {
  it("aller-retour : l'état survit à un rechargement", () => {
    const store = memory();
    const s = reducer(initialState(), { type: "profile/create", profileId: "p1", pseudo: "Tom", band: "9-11", at: "2026-12-27T00:00:00Z" });
    saveState(s, store);
    expect(loadState(store)).toEqual(s);
  });
  it("JSON invalide ou version inconnue : état initial, pas de crash", () => {
    const store = memory();
    store.setItem(STORAGE_KEY, "{pas du json");
    expect(loadState(store)).toEqual(initialState());
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 999, profiles: {} }));
    expect(loadState(store)).toEqual(initialState());
  });
  it("sans stockage disponible : fonctionne en mémoire", () => {
    expect(loadState(null)).toEqual(initialState());
    expect(() => saveState(initialState(), null)).not.toThrow();
  });
});
