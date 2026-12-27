# Architecture — socle technique (cahier des charges v2.0, partie 1)

Stack : React 18 + TypeScript (strict) + Vite, tests Vitest. Local-first (§6.1) : aucune dépendance réseau dans le socle.

## Structure

| Chemin | Rôle | Référence |
|---|---|---|
| `src/domain/bands.ts` | 4 bandes, styles S1–S4, registres L1/L2 | §2.2, IN-10 |
| `src/domain/invariants.ts` | Invariants IN-1 à IN-10 (texte de référence) | §2.3 |
| `src/domain/flags.ts` | Feature flags parent (F14, F16, F17, F18, hard stop) | §3.1, AC3/AC6/AC9 |
| `src/domain/screenTime.ts` | Options et défauts de temps d'écran, hard stop | §4.2 |
| `src/domain/pseudo.ts` | Validation du pseudo `[a-zA-Z0-9 _-]{2,20}` | §8.2 |
| `src/domain/types.ts` | Modèle de données consolidé | §6.3 |
| `src/blocks/book/` | F16 : assemblage déterministe des pages, critère « livre terminé », snapshot | §5.8, §6.6, ADR-081/083/086 |
| `src/blocks/micro-defis/` | F17 : sélection, points (0 pour socio-émotionnel), « Plus tard » | §5.7, IN-5 |
| `src/blocks/bibliotheque/` | F18 : tri, visibilité par rôle, archivage parent, suppression interdite | §5.9, IN-6/7/8 |

| `src/state/` | État unique (reducer pur), persistance locale, sélecteurs (déblocages, hard stop) | §6.1, §6.4 |
| `src/content/seed.ts` | Contenu **provisoire** : thèmes, puzzles, quiz, fragments, micro-défis (marqués `[PROVISOIRE]`) | §6.6, §8.9 |
| `src/blocks/puzzle/` | Logique du puzzle à permutation (mélange, échange, résolution) | §4.4 |
| `src/ui/screens/` | Les 16 écrans (§4.1) : `Entree` (accueil, profils, réglages, récompenses), `Gate` (parental gate), `Jeu` (carte, parcours, puzzle, quiz, livre, fin de série, micro-défi, couverture, hard stop), `Biblio` (bibliothèque) | §4.1 |
| `src/App.tsx` | Routeur par état : temps d'écran, hard stop en fin d'unité, gate parentale | §4.2 |

## Persistance

- État JSON unique dans `localStorage` (clé `apps-heros:state`), version `1`. Version inconnue ou JSON invalide → état initial, sans crash.
- Aucune donnée envoyée au réseau. Pas de texte libre enfant stocké.

## Règles appliquées dans le code

- **IN-4 / ADR-081** : aucun appel LLM ; le livre est assemblé à partir de fragments curés, sans hasard.
- **ADR-086** : un fragment L1 n'est jamais assemblé dans une page L2 (filtrage par registre).
- **IN-5** : `reportLater` ne produit ni pénalité, ni relance, ni blocage.
- **IN-8** : seul le parent archive ; un livre terminé ne peut pas être supprimé par l'enfant.
- **ADR-083** : un livre terminé est figé (copie des pages) et ne change plus.
- **Socio-émotionnel** : 0 point et opt-in parent désactivé par défaut.

## Limites connues (à traiter avant production)

- Le puzzle est une version simplifiée (permutation de pièces numérotées), sans illustrations sous licence ni packs DA.
- Le contenu est **provisoire** : fragments de livre, quiz et micro-défis ne sont ni validés Psycho / Expert Pédagogique / Legal, ni relus culturellement.
- Pas encore : sync signée (ADR-068/079), proxy IA (aucun appel LLM dans ce socle), packs d'assets DA signés, anecdotes (F13) et blagues (F14), tests d'accessibilité et de photosensibilité, playtests.
- Le temps d'écran se compte côté appareil (pas de vérification serveur).
- La liste des 16 écrans est reconstituée : le tableau §4.1 du cahier des charges n'est pas présent dans le texte fourni.

## Commandes

```
npm install
npm run dev        # serveur de dev sur 0.0.0.0:5173
npm test           # tests unitaires
npm run typecheck
npm run build
```
