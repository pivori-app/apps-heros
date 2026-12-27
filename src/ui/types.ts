import type { Action } from "../state/reducer";
import type { AppState, ProfileData } from "../state/model";

// Les 16 écrans (§4.1). Bibliothèque = écran 15 (§4.6).
export type Route =
  | "accueil"
  | "choix-profil"
  | "creation-profil"
  | "parental-gate"
  | "reglages-parent"
  | "recompenses"
  | "carte-themes"
  | "parcours"
  | "puzzle"
  | "quiz"
  | "page-livre"
  | "fin-serie"
  | "micro-defi"
  | "couverture-fin"
  | "hard-stop"
  | "bibliotheque";

export interface Ctx {
  themeId?: string;
  puzzleId?: string;
  bookId?: string;
}

export interface ScreenProps {
  state: AppState;
  profile: ProfileData | null;
  ctx: Ctx;
  dispatch: (a: Action) => void;
  /** replace : enchaînement interne d'une unité, ne crée pas d'entrée « retour ». */
  go: (route: Route, ctx?: Ctx, opts?: { replace?: boolean }) => void;
  /** Passe par l'écran parental (niveau 1 ou 2, §9a.2). */
  gate: (route: Route, ctx?: Ctx) => void;
  /** Fin d'unité (puzzle, quiz, page) : hard stop si le temps d'écran est atteint. */
  endUnit: (route: Route, ctx?: Ctx, opts?: { replace?: boolean }) => void;
}
