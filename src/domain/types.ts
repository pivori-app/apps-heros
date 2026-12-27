// Modèle de données consolidé (cahier des charges §6.3). Types TypeScript de référence.
import type { Band, Registre, StyleFamily } from "./bands";

export type ThemeId = string;
export type PuzzleId = string;

export interface ProfilEnfant {
  profilId: string;
  pseudo: string; // 2–20 caractères [a-zA-Z0-9 _-], jamais d'email enfant (§6.1)
  band: Band;
  flagsParent: import("./flags").ParentFlags;
  styleProfileRef: string;
  createdAt: string; // ISO 8601
}

export interface BookPage {
  pageId: string;
  themeId: ThemeId;
  band: Band;
  puzzleId: PuzzleId;
  registre: Registre;
  fragments: [string, string, string]; // [ouverture, action, transition]
  illustrationRef: string;
  ttsRef: string | null;
  unlockedAt: string | null;
  readCount: number;
}

export interface PageSnapshot {
  pageId: string;
  ordre: number;
  texte: string;
  illustrationRef: string;
  ttsRef: string | null;
  unlockedAt: string;
}

export type BookStatus = "en_cours" | "termine" | "archive";

export interface BookCover {
  titre: string;
  themeId: ThemeId;
  illustrationRef: string;
  pseudo: string;
  dateFin: string;
}

export interface Book {
  bookId: string;
  profilId: string;
  themeId: ThemeId;
  band: Band;
  status: BookStatus;
  startedAt: string;
  finishedAt: string | null;
  snapshotPages: PageSnapshot[];
  cover: BookCover | null;
  readCount: number;
  lastReadAt: string | null;
}

export interface LibraryEvent {
  eventId: string;
  profilId: string;
  bookId: string;
  action: "termine" | "ouvert" | "relu" | "archive";
  timestamp: string;
  signature: string;
}

export type MicroDefiSousType = "reflexion" | "logique" | "math" | "socio_emotionnel";

export interface MicroDefi {
  defiId: string;
  band: Band;
  sousType: MicroDefiSousType;
  themeId: ThemeId;
  texte: string;
  alternativeScolaire: string | null; // obligatoire pour socio_emotionnel
  points: number; // 0 pour socio_emotionnel (§5.7)
  validationRequise: "enfant" | "parent";
  actifParDefaut: boolean;
}

export interface MicroDefiEvent {
  eventId: string;
  profilId: string;
  defiId: string;
  realise: boolean;
  validePar: "enfant" | "parent";
  timestamp: string;
  signature: string;
}

export interface StyleProfile {
  band: Band;
  famille: StyleFamily;
  registre: Registre;
  chartVersion: string;
  fallback2d: boolean;
}

export interface AssetPack {
  packId: string;
  band: Band;
  themeId: ThemeId;
  uiAssetsRef: string;
  puzzleAssetsRef: string;
  bookAssetsRef: string;
  paletteRef: string;
  typoRef: string;
  soundRef: string;
  weightKb: number;
  signature: string;
}
