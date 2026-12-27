import { useState } from "react";
import { sortShelf, visibleFor, type SortMode } from "../../blocks/bibliotheque";
import { Btn, formatDate, Screen, speak, visibleText } from "../common";
import type { ScreenProps } from "../types";
import type { Book } from "../../domain/types";
import { nowIso } from "../../state/util";

const PER_PAGE = 4;

// 16. Bibliothèque personnelle (F18) — IN-6 à IN-8 : aucun classement, aucune suppression
export function Bibliotheque({ profile, dispatch, go }: ScreenProps) {
  const [sort, setSort] = useState<SortMode>("date_fin");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<Book | null>(null);

  if (!profile) return null;
  if (!profile.flags.bibliotheque) {
    return <Screen title="Ma bibliothèque" onBack={() => go("accueil")}><p>Bientôt disponible.</p></Screen>;
  }

  if (open) {
    return (
      <Screen title={open.cover?.titre ?? "Mon livre"} onBack={() => setOpen(null)}>
        {open.snapshotPages.map((pg) => (
          <article key={pg.pageId} className="page page-album">
            <p>{visibleText(pg.texte)}</p>
            <Btn variant="secondary" onClick={() => speak(visibleText(pg.texte))}>Écouter</Btn>
          </article>
        ))}
      </Screen>
    );
  }

  const shelf = sortShelf(visibleFor(profile.books, "enfant"), sort);
  if (shelf.length === 0) {
    return (
      <Screen title="Ma bibliothèque" onBack={() => go("accueil")}>
        <p className="lead">Ta bibliothèque est vide — termine un livre pour le voir ici !</p>
      </Screen>
    );
  }
  const pageCount = Math.ceil(shelf.length / PER_PAGE);
  const items = shelf.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  return (
    <Screen title="Ma bibliothèque" onBack={() => go("accueil")}>
      <div className="row">
        <Btn variant={sort === "date_fin" ? "primary" : "secondary"} onClick={() => setSort("date_fin")}>Récents</Btn>
        <Btn variant={sort === "theme" ? "primary" : "secondary"} onClick={() => setSort("theme")}>Par thème</Btn>
      </div>
      <div className="grid-2">
        {items.map((b) => (
          <button
            key={b.bookId}
            className="card cover-btn"
            aria-label={`Livre : ${b.cover?.titre ?? b.themeId}, terminé le ${formatDate(b.finishedAt)}`}
            onClick={() => {
              dispatch({ type: "book/read", bookId: b.bookId, at: nowIso() });
              setOpen(b);
            }}
          >
            <span className="theme-emoji" aria-hidden="true">📘</span>
            <strong>{b.cover?.titre ?? b.themeId}</strong>
            <span className="hint">Terminé le {formatDate(b.finishedAt)}</span>
          </button>
        ))}
      </div>
      <div className="row pager">
        <Btn variant="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</Btn>
        <span aria-live="polite">Page {page + 1} / {pageCount}</span>
        <Btn variant="secondary" disabled={page >= pageCount - 1} onClick={() => setPage(page + 1)}>Suivant</Btn>
      </div>
    </Screen>
  );
}
