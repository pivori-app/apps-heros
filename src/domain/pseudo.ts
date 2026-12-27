// Pseudo enfant : regex [a-zA-Z0-9 _-]{2,20} (§8.2), validé côté client et serveur.
const PSEUDO_RE = /^[a-zA-Z0-9 _-]{2,20}$/;

export function isValidPseudo(value: string): boolean {
  return PSEUDO_RE.test(value);
}
