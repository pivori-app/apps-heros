import { useCallback, useEffect, useMemo, useState } from "react";
import { BAND_PROFILES } from "../../domain/bands";
import { selectMicroDefi } from "../../blocks/micro-defis/select";
import {
  ENCOURAGEMENT_FIN_SERIE,
  MESSAGE_FIN_LIVRE,
  MICRO_DEFIS,
  PLACEHOLDER_NOTICE,
  PUZZLES_PER_SERIES,
  THEMES,
  findPuzzle,
  findTheme,
  puzzleGridSize,
  puzzlesOfTheme,
  quizFor,
} from "../../content/seed";
import {
  isFinishedBook,
  lastPuzzleOfTheme,
  puzzleStatus,
  themeProgress,
  themeState,
  totalPuzzlesDone,
  type ThemeState,
} from "../../state/selectors";
import { nowIso } from "../../state/util";
import { Btn, formatDate, Screen, speak, visibleText } from "../common";
import { Puzzle } from "../Puzzle";
import type { ScreenProps } from "../types";

const PER_PAGE = 4;

// 7. Carte des thèmes (F12) — pagination explicite, états verrouillé / disponible / en cours / complété
export function CarteThemes({ profile, dispatch, go }: ScreenProps) {
  const [page, setPage] = useState(0);
  if (!profile) return null;
  const pageCount = Math.ceil(THEMES.length / PER_PAGE);
  const items = THEMES.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  const label: Record<ThemeState, string> = {
    verrouille: "🔒 Verrouillé",
    disponible: "Disponible",
    en_cours: "En cours",
    complete: "✓ Terminé",
  };

  return (
    <Screen title={`Bonjour ${profile.pseudo}`} onBack={() => go("accueil")}>
      <div className="grid-2">
        {items.map((t) => {
          const st = themeState(profile, t.id);
          const prog = themeProgress(profile, t.id);
          const locked = st === "verrouille";
          return (
            <div key={t.id} className={`card theme-card theme-${st}`} style={{ borderColor: t.couleur }}>
              <div className="theme-emoji" aria-hidden="true">{t.emoji}</div>
              <h2>{t.nom}</h2>
              <p>{label[st]}{st === "en_cours" || st === "complete" ? ` · ${prog.done}/${prog.total} puzzles` : ""}</p>
              {!locked && <p className="hint">Livre : {prog.pagesUnlocked}/{prog.pagesTotal} pages</p>}
              <Btn
                disabled={locked}
                aria-label={locked ? `${t.nom}, verrouillé` : `Ouvrir ${t.nom}`}
                onClick={() => {
                  dispatch({ type: "theme/start", themeId: t.id, at: nowIso() });
                  go("parcours", { themeId: t.id });
                }}
              >
                {locked ? "Verrouillé" : st === "complete" ? "Revoir" : "Ouvrir"}
              </Btn>
            </div>
          );
        })}
      </div>
      <div className="row pager">
        <Btn variant="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</Btn>
        <span aria-live="polite">Page {page + 1} / {pageCount}</span>
        <Btn variant="secondary" disabled={page >= pageCount - 1} onClick={() => setPage(page + 1)}>Suivant</Btn>
      </div>
    </Screen>
  );
}

// 8. Parcours d'un thème (F11)
export function Parcours({ profile, ctx, go }: ScreenProps) {
  const theme = ctx.themeId ? findTheme(ctx.themeId) : undefined;
  if (!profile || !theme) return null;
  const prog = themeProgress(profile, theme.id);
  const defs = puzzlesOfTheme(theme.id);
  const lastPage = lastPuzzleOfTheme(theme.id);
  const hasPages = prog.pagesUnlocked > 0;
  return (
    <Screen title={`${theme.emoji} ${theme.nom}`} onBack={() => go("carte-themes")}>
      <p>Puzzles : {prog.done}/{prog.total} · Pages du livre : {prog.pagesUnlocked}/{prog.pagesTotal}</p>
      <ol className="list">
        {defs.map((def) => {
          const st = puzzleStatus(profile, def);
          const text = st === "fait" ? "Fait" : st === "a_faire" ? "À faire" : "Verrouillé";
          return (
            <li key={def.id} className="list-item">
              <span>Puzzle {def.index} · {text}</span>
              {st !== "verrouille" && (
                <Btn variant={st === "fait" ? "secondary" : "primary"} onClick={() => go("puzzle", { themeId: theme.id, puzzleId: def.id }, { replace: true })}>
                  {st === "fait" ? "Rejouer" : "Jouer"}
                </Btn>
              )}
            </li>
          );
        })}
      </ol>
      {hasPages && lastPage && (
        <Btn variant="secondary" onClick={() => go("page-livre", { themeId: theme.id, puzzleId: lastPage.id })}>
          Relire la dernière page
        </Btn>
      )}
    </Screen>
  );
}

// 9. Puzzle
export function PuzzleEcran({ profile, ctx, dispatch, go }: ScreenProps) {
  const theme = ctx.themeId ? findTheme(ctx.themeId) : undefined;
  const def = ctx.puzzleId ? findPuzzle(ctx.puzzleId) : undefined;
  const size = profile ? puzzleGridSize(profile.band) : 3;
  const solved = useCallback(() => {
    if (!theme || !def) return;
    dispatch({ type: "puzzle/complete", themeId: theme.id, puzzleId: def.id, at: nowIso() });
    go("quiz", ctx, { replace: true });
  }, [theme, def, ctx, dispatch, go]);
  if (!profile || !theme || !def) return null;
  return (
    <Screen title={`Puzzle ${def.index} · ${theme.nom}`} onBack={() => go("parcours", { themeId: theme.id })}>
      <p className="hint">Touche une case, puis une autre pour échanger les pièces. Remets-les dans l'ordre 1 à {size * size}.</p>
      <Puzzle size={size} color={theme.couleur} onSolved={solved} />
    </Screen>
  );
}

// 10. Quiz post-puzzle
export function Quiz({ ctx, dispatch, go }: ScreenProps) {
  const [choice, setChoice] = useState<number | null>(null);
  const q = ctx.puzzleId ? quizFor(ctx.puzzleId) : null;
  if (!q || !ctx.puzzleId) return null;
  const correct = choice === q.correct;
  return (
    <Screen title="Quiz">
      <p className="lead">{q.question}</p>
      <div className="stack">
        {q.options.map((opt, i) => (
          <Btn
            key={opt}
            variant={choice === null ? "secondary" : i === q.correct ? "primary" : "ghost"}
            disabled={choice !== null}
            onClick={() => setChoice(i)}
          >
            {opt}
          </Btn>
        ))}
      </div>
      {choice !== null && (
        <>
          <p role="status" className={correct ? "success" : "hint"}>
            {correct ? "Bravo !" : `Presque ! La bonne réponse était : ${q.options[q.correct]}.`}
          </p>
          <Btn
            onClick={() => {
              dispatch({ type: "quiz/answer", puzzleId: ctx.puzzleId!, correct });
              go("page-livre", ctx, { replace: true });
            }}
          >
            Continuer
          </Btn>
        </>
      )}
    </Screen>
  );
}

// 11. Page de livre (F16) — L1 album / L2 planche BD
export function PageLivre({ profile, ctx, endUnit }: ScreenProps) {
  if (!profile || !ctx.themeId || !ctx.puzzleId) return null;
  const page = (profile.pages[ctx.themeId] ?? []).find((p) => p.puzzleId === ctx.puzzleId);
  const def = findPuzzle(ctx.puzzleId);
  const isLast = def?.index === PUZZLES_PER_SERIES;
  const registre = BAND_PROFILES[profile.band].registre;
  return (
    <Screen title={page ? `Page ${page.ordre}` : "Page du livre"}>
      <article className={registre === "L1" ? "page page-album" : "page page-bd"}>
        <div className="page-illustration" aria-hidden="true">{THEMES.find((t) => t.id === ctx.themeId)?.emoji}</div>
        <p>{page ? visibleText(page.texte) : "Cette page n'est pas encore débloquée."}</p>
      </article>
      {page && <Btn variant="secondary" onClick={() => speak(visibleText(page.texte))}>Écouter</Btn>}
      <Btn onClick={() => endUnit(isLast ? "fin-serie" : "parcours", { themeId: ctx.themeId }, { replace: true })}>Continuer</Btn>
      <p className="hint">{PLACEHOLDER_NOTICE}</p>
    </Screen>
  );
}

// 12. Fin de série (F5)
export function FinSerie({ ctx, go }: ScreenProps) {
  return (
    <Screen title="Série terminée !">
      <p className="lead">{ENCOURAGEMENT_FIN_SERIE}</p>
      <Btn onClick={() => go("micro-defi", ctx, { replace: true })}>Continuer</Btn>
    </Screen>
  );
}

// 13. Micro-défi post-série (F17) — « Plus tard » toujours disponible, sans conséquence (IN-5)
export function MicroDefi({ profile, ctx, dispatch, go }: ScreenProps) {
  const defi = useMemo(() => {
    if (!profile || !ctx.themeId) return null;
    const totalSeries = Math.floor(totalPuzzlesDone(profile) / PUZZLES_PER_SERIES);
    return selectMicroDefi(MICRO_DEFIS, {
      band: profile.band,
      themeId: ctx.themeId,
      flags: profile.flags,
      seriesIndex: Math.max(0, totalSeries - 1),
      alreadyDone: new Set(Object.keys(profile.microDefis)),
    });
  }, [profile, ctx.themeId]);

  const afterDefi = () => {
    const finished = !!profile?.books.some((b) => b.themeId === ctx.themeId && isFinishedBook(b));
    go(finished ? "couverture-fin" : "carte-themes", ctx, { replace: true });
  };

  useEffect(() => {
    // Pas de micro-défi proposé (flag coupé ou catalogue épuisé) : on passe à la suite.
    if (!defi) afterDefi();
  });

  if (!defi) return null;
  return (
    <Screen title="Petit défi">
      <p className="lead">{defi.texte}</p>
      {defi.alternativeScolaire && <p className="hint">Alternative : {defi.alternativeScolaire}</p>}
      <div className="stack">
        <Btn onClick={() => { dispatch({ type: "microdefi/done", defiId: defi.defiId, realise: true, at: nowIso() }); afterDefi(); }}>
          C'est fait !
        </Btn>
        <Btn variant="ghost" onClick={() => { dispatch({ type: "microdefi/later", defiId: defi.defiId, at: nowIso() }); afterDefi(); }}>
          Plus tard
        </Btn>
      </div>
    </Screen>
  );
}

// 14. Couverture de fin de livre (§5.8)
export function CouvertureFin({ profile, ctx, go }: ScreenProps) {
  const theme = ctx.themeId ? findTheme(ctx.themeId) : undefined;
  const book = profile?.books.find((b) => b.themeId === ctx.themeId && isFinishedBook(b));
  if (!profile || !theme || !book?.cover) return null;
  return (
    <Screen title="Livre terminé !">
      <div className="card cover">
        <div className="theme-emoji" aria-hidden="true">{theme.emoji}</div>
        <h2>{book.cover.titre}</h2>
        <p>Terminé le {formatDate(book.cover.dateFin)}</p>
        <p>Pour {book.cover.pseudo}</p>
      </div>
      <p className="lead">{MESSAGE_FIN_LIVRE}</p>
      <div className="stack">
        {profile.flags.bibliotheque && (
          <Btn variant="secondary" onClick={() => go("bibliotheque")}>Ma bibliothèque</Btn>
        )}
        <Btn onClick={() => go("carte-themes")}>Continuer</Btn>
      </div>
    </Screen>
  );
}

// 15 bis. Stop doux (§4.2) — message neutre, pas de compte à rebours
export function HardStop({ go }: ScreenProps) {
  return (
    <Screen title="À demain !">
      <p className="lead">Tu as bien joué aujourd'hui. Ton livre t'attendra demain.</p>
      <Btn onClick={() => go("accueil")}>Retour à l'accueil</Btn>
    </Screen>
  );
}
