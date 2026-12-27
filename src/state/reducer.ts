import { archiveBook } from "../blocks/bibliotheque";
import { assemblePage } from "../blocks/book/assemble";
import { isBookFinished, markFinished } from "../blocks/book/completion";
import { pointsFor } from "../blocks/micro-defis/select";
import { BAND_PROFILES, type Band } from "../domain/bands";
import { DEFAULT_PARENT_FLAGS, type ParentFlags } from "../domain/flags";
import { isValidPseudo } from "../domain/pseudo";
import { isValidCustomScreenTime } from "../domain/screenTime";
import type { Book } from "../domain/types";
import { FRAGMENT_TABLE, MICRO_DEFIS, findPuzzle, findTheme, puzzlesOfTheme } from "../content/seed";
import { MAX_PROFILES, POINTS, logEvent, type AppState, type PageRecord, type ProfileData } from "./model";
import { puzzleAvailable } from "./selectors";

export type Action =
  | { type: "profile/create"; profileId: string; pseudo: string; band: Band; at: string }
  | { type: "profile/select"; profileId: string }
  | { type: "profile/setBand"; band: Band; at: string }
  | { type: "profile/setFlags"; flags: Partial<ParentFlags>; at: string }
  | { type: "profile/setScreenTime"; minutes: number; at: string }
  | { type: "time/add"; seconds: number; day: string }
  | { type: "theme/start"; themeId: string; at: string }
  | { type: "puzzle/complete"; themeId: string; puzzleId: string; at: string }
  | { type: "quiz/answer"; puzzleId: string; correct: boolean }
  | { type: "microdefi/done"; defiId: string; realise: boolean; at: string }
  | { type: "microdefi/later"; defiId: string; at: string }
  | { type: "book/archive"; bookId: string; at: string }
  | { type: "book/read"; bookId: string; at: string };

export function newProfileData(profileId: string, pseudo: string, band: Band, at: string): ProfileData {
  return {
    profileId,
    pseudo,
    band,
    flags: { ...DEFAULT_PARENT_FLAGS },
    createdAt: at,
    screenTimeLimitMin: BAND_PROFILES[band].screenTimeDefaultMin,
    usedSecByDay: {},
    points: 0,
    puzzlesDone: {},
    quizCorrect: {},
    books: [],
    pages: {},
    microDefis: {},
    events: [],
  };
}

function withActive(state: AppState, fn: (p: ProfileData) => ProfileData): AppState {
  const id = state.activeProfileId;
  if (!id || !state.profiles[id]) return state;
  return { ...state, profiles: { ...state.profiles, [id]: fn(state.profiles[id]) } };
}

/** Un seul livre par thème ; créé au premier démarrage du thème. */
function startBook(p: ProfileData, themeId: string, at: string): ProfileData {
  if (p.books.some((b) => b.themeId === themeId)) return p;
  const book: Book = {
    bookId: `${p.profileId}:${themeId}`,
    profilId: p.profileId,
    themeId,
    band: p.band,
    status: "en_cours",
    startedAt: at,
    finishedAt: null,
    snapshotPages: [],
    cover: null,
    readCount: 0,
    lastReadAt: null,
  };
  return { ...p, books: [...p.books, book] };
}

function completePuzzle(p: ProfileData, themeId: string, puzzleId: string, at: string): ProfileData {
  const def = findPuzzle(puzzleId);
  const theme = findTheme(themeId);
  if (!def || !theme || def.themeId !== themeId) return p;
  const prev = p.puzzlesDone[puzzleId];
  // Ordre linéaire : un puzzle non encore fait n'est jouable que si le précédent est fait.
  if (!prev && !puzzleAvailable(p, def)) return p;

  const puzzlesDone = { ...p.puzzlesDone, [puzzleId]: { completions: (prev?.completions ?? 0) + 1 } };
  let next: ProfileData = { ...p, puzzlesDone, points: p.points + (prev ? 0 : POINTS.puzzle) };
  // Rejouer ne régénère pas de page : la page est figée à la première complétion.
  if (prev) return next;

  next = startBook(next, themeId, at);
  const existing = next.pages[themeId] ?? [];
  const pageId = `${puzzleId}-page`;
  const assembled = assemblePage(
    {
      themeId,
      band: next.band,
      registre: BAND_PROFILES[next.band].registre,
      puzzleId,
      puzzleIndex: def.index - 1,
      pageId,
    },
    FRAGMENT_TABLE,
  );
  const page: PageRecord = {
    pageId,
    ordre: existing.length + 1,
    texte: assembled.texte,
    illustrationRef: `generic:${themeId}`,
    ttsRef: null,
    unlockedAt: at,
    puzzleId,
    usedFallback: assembled.usedFallback,
  };
  const pages = { ...next.pages, [themeId]: [...existing, page] };
  next = { ...next, pages };

  const book = next.books.find((b) => b.themeId === themeId && b.status === "en_cours");
  if (!book) return next;
  const defs = puzzlesOfTheme(themeId);
  const last = defs[defs.length - 1];
  const finished = isBookFinished({
    puzzlesTotal: defs.length,
    puzzlesCompleted: defs.filter((d) => next.puzzlesDone[d.id]).length,
    pagesUnlocked: pages[themeId].length,
    lastPageUnlocked: pages[themeId].some((pg) => pg.puzzleId === last.id),
  });
  if (!finished) return next;

  const closed: Book = {
    ...markFinished(book, at, pages[themeId]),
    cover: {
      titre: `Mon livre : ${theme.nom}`,
      themeId,
      illustrationRef: `generic:${themeId}`,
      pseudo: next.pseudo,
      dateFin: at,
    },
  };
  return logEvent({ ...next, books: next.books.map((b) => (b.bookId === book.bookId ? closed : b)) }, "livre/termine", at);
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "profile/create": {
      if (Object.keys(state.profiles).length >= MAX_PROFILES) return state;
      if (state.profiles[action.profileId] || !isValidPseudo(action.pseudo)) return state;
      const p = newProfileData(action.profileId, action.pseudo, action.band, action.at);
      return { ...state, activeProfileId: action.profileId, profiles: { ...state.profiles, [action.profileId]: p } };
    }
    case "profile/select":
      return state.profiles[action.profileId] ? { ...state, activeProfileId: action.profileId } : state;

    case "profile/setBand":
      return withActive(state, (p) => logEvent({ ...p, band: action.band }, "profil/bande", action.at));

    case "profile/setFlags":
      return withActive(state, (p) => {
        const next = { ...p, flags: { ...p.flags, ...action.flags } };
        const changed = "hardStopSuspendu" in action.flags && action.flags.hardStopSuspendu !== p.flags.hardStopSuspendu;
        return changed
          ? logEvent(next, action.flags.hardStopSuspendu ? "hard-stop/suspendu" : "hard-stop/reactive", action.at)
          : next;
      });

    case "profile/setScreenTime":
      if (!isValidCustomScreenTime(action.minutes)) return state;
      return withActive(state, (p) => logEvent({ ...p, screenTimeLimitMin: action.minutes }, "temps/limite", action.at));

    case "time/add":
      return withActive(state, (p) => ({
        ...p,
        usedSecByDay: { ...p.usedSecByDay, [action.day]: (p.usedSecByDay[action.day] ?? 0) + action.seconds },
      }));

    case "theme/start":
      if (!findTheme(action.themeId)) return state;
      return withActive(state, (p) => startBook(p, action.themeId, action.at));

    case "puzzle/complete":
      return withActive(state, (p) => completePuzzle(p, action.themeId, action.puzzleId, action.at));

    case "quiz/answer":
      return withActive(state, (p) => {
        if (!action.correct || p.quizCorrect[action.puzzleId]) return p;
        return { ...p, quizCorrect: { ...p.quizCorrect, [action.puzzleId]: true }, points: p.points + POINTS.quiz };
      });

    case "microdefi/done":
    case "microdefi/later":
      return withActive(state, (p) => {
        const defi = MICRO_DEFIS.find((d) => d.defiId === action.defiId);
        if (!defi || p.microDefis[defi.defiId]) return p;
        // « Plus tard » : aucune pénalité, aucune relance (IN-5) — seul « réalisé » peut rapporter des points.
        const realise = action.type === "microdefi/done" && action.realise;
        return {
          ...p,
          points: p.points + pointsFor(defi, realise),
          microDefis: { ...p.microDefis, [defi.defiId]: { realise, at: action.at } },
        };
      });

    case "book/archive":
      return withActive(state, (p) => {
        const book = p.books.find((b) => b.bookId === action.bookId);
        if (!book) return p;
        try {
          const archived = archiveBook(book, "parent");
          return logEvent({ ...p, books: p.books.map((b) => (b.bookId === book.bookId ? archived : b)) }, "livre/archive", action.at);
        } catch {
          return p;
        }
      });

    case "book/read":
      return withActive(state, (p) => ({
        ...p,
        books: p.books.map((b) =>
          b.bookId === action.bookId ? { ...b, readCount: b.readCount + 1, lastReadAt: action.at } : b,
        ),
      }));

    default:
      return state;
  }
}
