import type { Band } from "../domain/bands";
import type { ParentFlags } from "../domain/flags";
import type { Book, PageSnapshot } from "../domain/types";

export const STATE_VERSION = 1;
export const MAX_PROFILES = 4;
export const POINTS = { puzzle: 10, quiz: 5 } as const;
const MAX_EVENTS = 200;

export interface PageRecord extends PageSnapshot {
  puzzleId: string;
  usedFallback: boolean;
}

export interface ProfileData {
  profileId: string;
  pseudo: string;
  band: Band;
  flags: ParentFlags;
  createdAt: string;
  screenTimeLimitMin: number;
  usedSecByDay: Record<string, number>;
  points: number;
  puzzlesDone: Record<string, { completions: number }>;
  quizCorrect: Record<string, boolean>;
  books: Book[];
  pages: Record<string, PageRecord[]>; // par thème, pages en cours de livre
  microDefis: Record<string, { realise: boolean; at: string }>;
  events: { type: string; at: string }[]; // journal technique minimal (pas de texte enfant)
}

export interface AppState {
  version: number;
  activeProfileId: string | null;
  profiles: Record<string, ProfileData>;
}

export function initialState(): AppState {
  return { version: STATE_VERSION, activeProfileId: null, profiles: {} };
}

export function logEvent(p: ProfileData, type: string, at: string): ProfileData {
  return { ...p, events: [...p.events, { type, at }].slice(-MAX_EVENTS) };
}
