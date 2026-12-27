// Persistance locale (local-first, §6.1). Données enfant : pas d'envoi réseau.
import { initialState, STATE_VERSION, type AppState } from "./model";

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const STORAGE_KEY = "apps-heros:state";

export function defaultStorage(): KeyValueStorage | null {
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null; // stockage bloqué par le navigateur
  }
}

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<AppState>;
  return v.version === STATE_VERSION && !!v.profiles && typeof v.profiles === "object";
}

export function loadState(storage: KeyValueStorage | null = defaultStorage()): AppState {
  if (!storage) return initialState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    const parsed: unknown = JSON.parse(raw);
    return isAppState(parsed) ? parsed : initialState();
  } catch {
    return initialState();
  }
}

export function saveState(state: AppState, storage: KeyValueStorage | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota dépassé : on garde l'état en mémoire, pas de crash
  }
}
