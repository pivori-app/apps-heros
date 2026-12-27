// Invariants produit IN-1 à IN-10 (cahier des charges §2.3).
// Ces constantes servent de référence pour les tests de conformité et la revue de code.

export const INVARIANTS = {
  IN1: "Le compagnon IA ne demande jamais de PII.",
  IN2: "Détection de détresse → escalade vers l'adulte (message parent, stop session si critique).",
  IN3: "Ton non-compétitif, non culpabilisant, jamais de comparaison entre enfants.",
  IN4: "Aucun chat libre ; aucun contenu narratif généré par LLM au MVP.",
  IN5: "Aucun micro-défi socio-émotionnel n'est une obligation ; « Plus tard » toujours disponible, sans conséquence.",
  IN6: "Livre et Bibliothèque : aucune PII ni avatar enfant sans consentement parental séparé.",
  IN7: "Bibliothèque strictement personnelle : aucun classement, compteur public, comparaison ni partage.",
  IN8: "Un livre terminé ne peut pas être supprimé par l'enfant ; seul le parent peut l'archiver.",
  IN9: "Aucun élément graphique ne reproduit une œuvre, un personnage ou une marque sous licence.",
  IN10: "Le style est déterminé par la bande déclarée par le parent ; pas de bascule vers une bande supérieure ni déblocage par points/achat.",
} as const;

export type InvariantId = keyof typeof INVARIANTS;
