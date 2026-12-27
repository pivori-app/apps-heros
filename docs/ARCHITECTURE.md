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

## Audit (v2.0 du socle) — état réel

Vérifié : typecheck, 54 tests (logique + parcours complet dans l'interface jsdom), build, `npm audit` (0 vulnérabilité après mise à jour de vite 6 / vitest 4).

Corrigé suite à l'audit :
- Navigation par historique navigateur : le bouton « retour » reste dans l'application ; les étapes d'une unité (puzzle → quiz → page → parcours) remplacent leur entrée.
- Marqueur `[PROVISOIRE]` retiré du texte affiché à l'enfant en production (conservé en développement).
- Gate parentale renforcée : calcul à deux chiffres + maintien de 3 s (ne remplace pas une vérification parentale).
- Réglage « blagues » retiré de l'interface (F14 non implémenté).

## Limites connues — bloquantes avant tout usage avec de vrais enfants

- **Vérification parentale (VPC, §9a.2)** : non implémentée. La gate actuelle ne résiste pas à un enfant qui sait lire et calculer.
- **Chiffrement au repos (§9b.2)** : non implémenté. `localStorage` est en clair. Une clé stockée à côté des données ne protège rien : il faut un trousseau du système (Keychain / Keystore).
- **Intégrité des snapshots (§9b.4)** : pas de hash ni de signature.
- **Points et temps d'écran (§6.4, ADR-068/079)** : calculés et stockés sur l'appareil, non signés, rejouables. Le temps d'écran est contournable (changement d'heure, effacement du stockage).
- **Contenu provisoire** : quiz, fragments de livre et micro-défis ne sont pas validés Psycho, Expert Pédagogique ni Legal.
- **Accessibilité** : libellés ARIA et tailles de cible posés, mais aucun test lecteur d'écran, zoom 200 % ou contraste mesuré.
- **Hors périmètre de ce socle** : sync, proxy IA, packs DA signés, anecdotes (F13), playtests.
- `vite.config.ts` autorise tous les hôtes (`allowedHosts: true`) pour l'aperçu : à restreindre hors aperçu.
- La liste des 16 écrans est reconstituée : le tableau §4.1 du cahier des charges n'est pas dans le texte fourni.

## Commandes

```
npm install
npm run dev        # serveur de dev sur 0.0.0.0:5173
npm test           # tests unitaires
npm run typecheck
npm run build
```
