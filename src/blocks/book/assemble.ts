// Bloc F16 — assemblage déterministe d'une page de livre (§6.6, ADR-081, ADR-086).
// Aucun LLM, aucun hasard : sélection par table de correspondance.
import type { Band, Registre } from "../../domain/bands";
import type { BookPage, PuzzleId, ThemeId } from "../../domain/types";

export type FragmentKind = "ouverture" | "action" | "transition";

export interface Fragment {
  fragmentId: string;
  kind: FragmentKind;
  themeId: ThemeId;
  band: Band;
  registre: Registre;
  puzzleId: PuzzleId | null; // requis pour "action", null sinon
  texte: string;
}

export interface FragmentTable {
  fragments: readonly Fragment[];
}

export interface PageSpec {
  themeId: ThemeId;
  band: Band;
  registre: Registre;
  puzzleId: PuzzleId;
  puzzleIndex: number; // index du puzzle dans la série (pour la transition)
  pageId: string;
}

export interface AssembledPage {
  page: Pick<BookPage, "pageId" | "themeId" | "band" | "puzzleId" | "registre" | "fragments">;
  texte: string;
  usedFallback: boolean;
}

/** Page de secours pré-écrite par bande (validée Psycho, §5.8). */
export const FALLBACK_TEXT: Record<Band, string> = {
  "3-5": "Une nouvelle page s'ouvre.",
  "6-8": "L'aventure continue. Tourne la page pour découvrir la suite.",
  "9-11": "L'histoire avance. Le prochain chapitre t'attend.",
  "12-14": "Le récit se poursuit. Le chapitre suivant est prêt quand tu l'es.",
};

function pick(list: readonly Fragment[], index: number): Fragment | undefined {
  if (list.length === 0) return undefined;
  return list[((index % list.length) + list.length) % list.length];
}

/**
 * Assemble une page : ouverture + action + transition.
 * Règles : filtrage strict par thème × bande × registre (L1 jamais avec L2, ADR-086),
 * fallback générique si un fragment manque.
 */
export function assemblePage(spec: PageSpec, table: FragmentTable): AssembledPage {
  const match = (f: Fragment) =>
    f.themeId === spec.themeId && f.band === spec.band && f.registre === spec.registre;

  const ouverture = pick(table.fragments.filter((f) => f.kind === "ouverture" && match(f)), 0);
  const action = pick(
    table.fragments.filter((f) => f.kind === "action" && match(f) && f.puzzleId === spec.puzzleId),
    0,
  );
  const transition = pick(table.fragments.filter((f) => f.kind === "transition" && match(f)), spec.puzzleIndex);

  const usedFallback = !(ouverture && action && transition);
  const texte = usedFallback
    ? FALLBACK_TEXT[spec.band]
    : [ouverture!.texte, action!.texte, transition!.texte].join(" ");

  return {
    page: {
      pageId: spec.pageId,
      themeId: spec.themeId,
      band: spec.band,
      puzzleId: spec.puzzleId,
      registre: spec.registre,
      fragments: [ouverture?.fragmentId ?? "fallback", action?.fragmentId ?? "fallback", transition?.fragmentId ?? "fallback"],
    },
    texte,
    usedFallback,
  };
}
