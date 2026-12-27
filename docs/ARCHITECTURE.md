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
| `src/App.tsx` | Écran de démonstration du socle (pas encore les 16 écrans) | §4.1 |

## Règles appliquées dans le code

- **IN-4 / ADR-081** : aucun appel LLM ; le livre est assemblé à partir de fragments curés, sans hasard.
- **ADR-086** : un fragment L1 n'est jamais assemblé dans une page L2 (filtrage par registre).
- **IN-5** : `reportLater` ne produit ni pénalité, ni relance, ni blocage.
- **IN-8** : seul le parent archive ; un livre terminé ne peut pas être supprimé par l'enfant.
- **ADR-083** : un livre terminé est figé (copie des pages) et ne change plus.
- **Socio-émotionnel** : 0 point et opt-in parent désactivé par défaut.

## Hors socle (à venir)

Écrans, rendu des puzzles, persistance locale, sync signée (ADR-068/079), IA compagnon (proxy backend), packs d'assets DA, tests d'accessibilité et de photosensibilité, contenus curés (fragments, micro-défis, anecdotes, blagues) — ces contenus ne sont pas encore produits.

## Commandes

```
npm install
npm run dev        # serveur de dev sur 0.0.0.0:5173
npm test           # tests unitaires
npm run typecheck
npm run build
```
