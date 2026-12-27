// Contenu de démonstration. TOUT ce fichier est PROVISOIRE : rien n'est validé Psycho,
// Expert Pédagogique ou Legal. Les textes du livre sont marqués [PROVISOIRE] et doivent être
// remplacés par les fragments curés (cahier des charges §6.6, §8.9). Aucune génération LLM.
import { BAND_PROFILES, BANDS, type Band } from "../domain/bands";
import type { Fragment } from "../blocks/book/assemble";
import type { MicroDefi } from "../domain/types";

export const PLACEHOLDER_NOTICE =
  "Contenu provisoire : non validé (Psycho, Expert Pédagogique, Legal). À remplacer avant production.";

export const PUZZLES_PER_SERIES = 3;
export const ENCOURAGEMENT_FIN_SERIE = "Bravo ! Tu as terminé cette série de puzzles.";
export const MESSAGE_FIN_LIVRE = "Ton livre est terminé. Tu peux le relire quand tu veux !";

export interface ThemeDef {
  id: string;
  nom: string;
  emoji: string;
  couleur: string;
}

// Thèmes génériques uniquement (IN-9) : aucun personnage ni marque sous licence.
export const THEMES: readonly ThemeDef[] = [
  { id: "aventure", nom: "Aventure", emoji: "🗺️", couleur: "#f4b860" },
  { id: "animaux", nom: "Animaux", emoji: "🐘", couleur: "#9bd3a6" },
  { id: "science", nom: "Science", emoji: "🔬", couleur: "#a9c8f0" },
  { id: "ferme", nom: "Ferme", emoji: "🐄", couleur: "#e8d28f" },
  { id: "ville", nom: "Ville", emoji: "🏙️", couleur: "#c3c7d1" },
  { id: "mer", nom: "Mer", emoji: "🐬", couleur: "#8fd6e0" },
  { id: "moyen-age", nom: "Moyen Âge", emoji: "🏰", couleur: "#d6b3a0" },
  { id: "espace", nom: "Espace", emoji: "🚀", couleur: "#b7a6e6" },
];

export interface PuzzleDef {
  id: string;
  themeId: string;
  index: number; // 1..PUZZLES_PER_SERIES
}

export const PUZZLES: readonly PuzzleDef[] = THEMES.flatMap((t) =>
  Array.from({ length: PUZZLES_PER_SERIES }, (_, i) => ({ id: `${t.id}-${i + 1}`, themeId: t.id, index: i + 1 })),
);

export function findTheme(themeId: string): ThemeDef | undefined {
  return THEMES.find((t) => t.id === themeId);
}

export function findPuzzle(puzzleId: string): PuzzleDef | undefined {
  return PUZZLES.find((p) => p.id === puzzleId);
}

export function puzzlesOfTheme(themeId: string): PuzzleDef[] {
  return PUZZLES.filter((p) => p.themeId === themeId);
}

/** Grille du puzzle : 2×2 pour 3–5, 3×3 au-delà (§4.4 / simplification MVP). */
export function puzzleGridSize(band: Band): number {
  return band === "3-5" ? 2 : 3;
}

// ---- Quiz (provisoire, un par puzzle) ----
interface QuizRaw {
  question: string;
  correct: string;
  wrong: [string, string];
}

const QUIZ_RAW: Record<string, QuizRaw[]> = {
  aventure: [
    { question: "Quel objet montre le chemin vers le trésor ?", correct: "La carte", wrong: ["La chaussette", "Le parapluie"] },
    { question: "Que met-on dans son sac pour une randonnée ?", correct: "De l'eau", wrong: ["Une enclume", "Un piano"] },
    { question: "Quel instrument aide à trouver le nord ?", correct: "La boussole", wrong: ["La toupie", "Le sifflet"] },
  ],
  animaux: [
    { question: "Quel animal a une longue trompe ?", correct: "L'éléphant", wrong: ["Le lion", "Le poisson"] },
    { question: "Quel animal pond des œufs ?", correct: "La poule", wrong: ["La vache", "Le chat"] },
    { question: "Quel animal vit surtout dans l'eau ?", correct: "Le dauphin", wrong: ["Le hérisson", "Le cheval"] },
  ],
  science: [
    { question: "Quel outil sert à voir de tout petits objets ?", correct: "Le microscope", wrong: ["Le marteau", "Le peigne"] },
    { question: "Que faut-il pour faire fondre la glace ?", correct: "De la chaleur", wrong: ["Du bruit", "Un nuage"] },
    { question: "Quel est le contraire de « chaud » ?", correct: "Froid", wrong: ["Lourd", "Rapide"] },
  ],
  ferme: [
    { question: "Quel animal donne du lait ?", correct: "La vache", wrong: ["Le renard", "Le lapin"] },
    { question: "Qui s'occupe des animaux de la ferme ?", correct: "L'agriculteur", wrong: ["Le pilote", "Le pompier"] },
    { question: "Que donne une poule ?", correct: "Des œufs", wrong: ["Du miel", "Du sable"] },
  ],
  ville: [
    { question: "Où attend-on le bus ?", correct: "À l'arrêt", wrong: ["Dans la mer", "Sur la lune"] },
    { question: "Qui éteint les incendies ?", correct: "Les pompiers", wrong: ["Les pêcheurs", "Les jardiniers"] },
    { question: "Où emprunte-t-on des livres ?", correct: "À la bibliothèque", wrong: ["Au stade", "À la gare"] },
  ],
  mer: [
    { question: "Quel animal vit dans la mer ?", correct: "La baleine", wrong: ["La souris", "Le hérisson"] },
    { question: "Quel goût a l'eau de mer ?", correct: "Salé", wrong: ["Sucré", "Acide"] },
    { question: "À quoi sert un phare ?", correct: "Guider les bateaux", wrong: ["Cuire le pain", "Tricoter"] },
  ],
  "moyen-age": [
    { question: "Où vivait un seigneur au Moyen Âge ?", correct: "Dans un château", wrong: ["Dans un igloo", "Dans une fusée"] },
    { question: "Qui protégeait le château ?", correct: "Les chevaliers", wrong: ["Les dentistes", "Les cuisiniers"] },
    { question: "Que portait un chevalier pour se protéger ?", correct: "Une armure", wrong: ["Un maillot de bain", "Des lunettes de soleil"] },
  ],
  espace: [
    { question: "Quel astre éclaire la Terre le jour ?", correct: "Le Soleil", wrong: ["La Lune", "Mars"] },
    { question: "Comment s'appelle notre planète ?", correct: "La Terre", wrong: ["Neptune", "Pluton"] },
    { question: "Que transporte une fusée ?", correct: "Des astronautes", wrong: ["Des poissons rouges", "Des pommes de terre"] },
  ],
};

export interface QuizItem {
  question: string;
  options: string[];
  correct: number;
}

/** Quiz d'un puzzle. La bonne réponse tourne de position selon l'index (pas toujours en premier). */
export function quizFor(puzzleId: string): QuizItem | null {
  const def = findPuzzle(puzzleId);
  if (!def) return null;
  const raw = QUIZ_RAW[def.themeId]?.[def.index - 1];
  if (!raw) return null;
  const correct = (def.index - 1) % 3;
  const options = [raw.wrong[0], raw.wrong[1]];
  options.splice(correct, 0, raw.correct);
  return { question: raw.question, options, correct };
}

// ---- Fragments du livre (provisoires, assemblage déterministe) ----
function placeholderFragments(): Fragment[] {
  const out: Fragment[] = [];
  for (const t of THEMES) {
    for (const band of BANDS) {
      const registre = BAND_PROFILES[band].registre;
      out.push({
        fragmentId: `${t.id}-${band}-ouv`, kind: "ouverture", themeId: t.id, band, registre, puzzleId: null,
        texte: `[PROVISOIRE] Dans le thème ${t.nom.toLowerCase()}, une nouvelle aventure commence.`,
      });
      out.push({
        fragmentId: `${t.id}-${band}-trans`, kind: "transition", themeId: t.id, band, registre, puzzleId: null,
        texte: "[PROVISOIRE] Le chemin continue vers la suite.",
      });
    }
  }
  for (const pz of PUZZLES) {
    for (const band of BANDS) {
      const registre = BAND_PROFILES[band].registre;
      out.push({
        fragmentId: `${pz.id}-${band}-act`, kind: "action", themeId: pz.themeId, band, registre, puzzleId: pz.id,
        texte: registre === "L1"
          ? "[PROVISOIRE] Tu remets les morceaux dans l'ordre."
          : "[PROVISOIRE] Case après case, l'image se reconstitue.",
      });
    }
  }
  return out;
}

export const FRAGMENT_TABLE: { readonly fragments: readonly Fragment[] } = { fragments: placeholderFragments() };

// ---- Micro-défis (provisoires ; socio-émotionnel : 0 point, alternative obligatoire) ----
export const MICRO_DEFIS: readonly MicroDefi[] = [
  { defiId: "md-3-5-ref-1", band: "3-5", sousType: "reflexion", themeId: "*", texte: "Trouve une chose ronde autour de toi et montre-la.", alternativeScolaire: null, points: 5, validationRequise: "enfant", actifParDefaut: true },
  { defiId: "md-3-5-soc-1", band: "3-5", sousType: "socio_emotionnel", themeId: "*", texte: "Fais un gros câlin à un adulte de la maison.", alternativeScolaire: "Fais un bisou de loin à quelqu'un que tu aimes.", points: 0, validationRequise: "enfant", actifParDefaut: true },
  { defiId: "md-6-8-math-1", band: "6-8", sousType: "math", themeId: "*", texte: "Compte de 5 en 5 jusqu'à 50, à voix haute.", alternativeScolaire: null, points: 5, validationRequise: "enfant", actifParDefaut: true },
  { defiId: "md-6-8-soc-1", band: "6-8", sousType: "socio_emotionnel", themeId: "*", texte: "Dis merci à quelqu'un qui t'a aidé aujourd'hui.", alternativeScolaire: "Dessine un cœur pour quelqu'un que tu aimes.", points: 0, validationRequise: "enfant", actifParDefaut: true },
  { defiId: "md-9-11-log-1", band: "9-11", sousType: "logique", themeId: "*", texte: "Quel mot est l'intrus : pomme, banane, carotte, orange ?", alternativeScolaire: null, points: 5, validationRequise: "enfant", actifParDefaut: true },
  { defiId: "md-9-11-math-1", band: "9-11", sousType: "math", themeId: "*", texte: "Calcule 12 × 4 de tête, puis vérifie avec une autre méthode.", alternativeScolaire: null, points: 5, validationRequise: "enfant", actifParDefaut: true },
  { defiId: "md-12-14-log-1", band: "12-14", sousType: "logique", themeId: "*", texte: "Trouve la règle de la suite 2, 4, 8, 16, puis donne le terme suivant.", alternativeScolaire: null, points: 5, validationRequise: "enfant", actifParDefaut: true },
  { defiId: "md-12-14-soc-1", band: "12-14", sousType: "socio_emotionnel", themeId: "*", texte: "Propose à un proche une activité calme pour ce soir.", alternativeScolaire: "Écris un message positif à quelqu'un, sans obligation de réponse.", points: 0, validationRequise: "enfant", actifParDefaut: true },
];
