import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { App } from "../App";
import { STORAGE_KEY } from "../state/storage";

// Lit l'état de puzzle depuis le DOM et le résout en cliquant (tap-tap), comme un enfant.
function solvePuzzle() {
  for (let pos = 0; pos < 9; pos++) {
    // Dès la dernière permutation, l'écran passe au quiz : plus de cases à cliquer.
    if (screen.queryAllByRole("button", { name: /^Case \d+, pièce numéro \d+/ }).length === 0) return;
    const tiles = () => screen.getAllByRole("button", { name: /^Case \d+, pièce numéro \d+/ });
    const pieceAt = (i: number) => {
      const m = tiles()[i].getAttribute("aria-label")!.match(/pièce numéro (\d+)/)!;
      return Number(m[1]) - 1;
    };
    const q = Array.from({ length: 9 }, (_, i) => i).find((i) => pieceAt(i) === pos)!;
    if (q !== pos) {
      fireEvent.click(tiles()[pos]);
      fireEvent.click(tiles()[q]);
    }
  }
}

describe("parcours complet dans l'interface", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", false); // parcours vu par l'enfant en production
    localStorage.clear();
    window.history.replaceState(null, "");
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it("gate → profil → thème → puzzle → quiz → page → retour navigateur", async () => {
    render(<App />);

    // Gate parentale : calcul puis maintien 3 s
    fireEvent.click(screen.getByRole("button", { name: "Jouer" }));
    const text = screen.getByText(/Combien font/).textContent!;
    const [, a, b] = text.match(/(\d+) × (\d+)/)!;
    fireEvent.change(screen.getByLabelText("Réponse"), { target: { value: String(Number(a) * Number(b)) } });
    fireEvent.click(screen.getByRole("button", { name: "Valider" }));
    const hold = screen.getByRole("button", { name: "Maintenir pour continuer" });
    fireEvent.pointerDown(hold);
    await act(() => new Promise((r) => setTimeout(r, 3200)));

    // Création du profil : pseudo avec accent refusé
    fireEvent.change(screen.getByLabelText("Pseudo de l'enfant"), { target: { value: "Léa" } });
    fireEvent.click(screen.getByRole("button", { name: "Créer le profil" }));
    expect(screen.getByRole("alert").textContent).toMatch(/2 à 20 caractères/);
    fireEvent.change(screen.getByLabelText("Pseudo de l'enfant"), { target: { value: "Lea_42" } });
    fireEvent.click(screen.getByRole("button", { name: "Créer le profil" }));

    // Carte des thèmes
    expect(await screen.findByText("Bonjour Lea_42")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ouvrir Aventure" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Ferme, verrouillé/ })).toBeTruthy();

    // Parcours → premier puzzle
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir Aventure" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Jouer" })[0]);

    // Puzzle résolu par l'enfant (6–8 ans : grille 3×3)
    solvePuzzle();

    // Quiz : bonne réponse
    fireEvent.click(await screen.findByRole("button", { name: "La carte" }));
    expect(screen.getByRole("status").textContent).toBe("Bravo !");
    fireEvent.click(screen.getByRole("button", { name: "Continuer" }));

    // Page de livre (texte provisoire sans marqueur en production)
    expect(await screen.findByText("Page 1")).toBeTruthy();
    const page = document.querySelector(".page p")!.textContent!;
    expect(page).not.toContain("[PROVISOIRE]");
    fireEvent.click(screen.getByRole("button", { name: "Continuer" }));

    // Retour au parcours : puzzle 1 marqué « Fait », points enregistrés
    expect(await screen.findByText(/Puzzle 1 · Fait/)).toBeTruthy();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    const p = Object.values(saved.profiles)[0] as { points: number; pages: Record<string, unknown[]> };
    expect(p.points).toBe(15);
    expect(p.pages.aventure).toHaveLength(1);

    // Bouton retour du navigateur : retour à la carte des thèmes, pas de sortie de l'application
    await act(async () => {
      window.history.back();
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(await screen.findByText("Bonjour Lea_42")).toBeTruthy();
  }, 20000);

  it("la bibliothèque vide affiche le message doux", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      activeProfileId: "p1",
      profiles: {
        p1: {
          profileId: "p1", pseudo: "Tom", band: "9-11", flags: { livrePersonnalise: true, microDefis: true, microDefisSocioEmotionnel: false, bibliotheque: true, hardStopSuspendu: false },
          createdAt: "2026-12-27T00:00:00Z", screenTimeLimitMin: 20, usedSecByDay: {}, points: 0, puzzlesDone: {}, quizCorrect: {}, books: [], pages: {}, microDefis: {}, events: [],
        },
      },
    }));
    window.history.replaceState({ route: "bibliotheque", ctx: {} }, "");
    render(<App />);
    expect(await screen.findByText(/Ta bibliothèque est vide/)).toBeTruthy();
    const scope = within(document.body);
    expect(scope.queryByRole("button", { name: /Livre :/ })).toBeNull();
  });
});
