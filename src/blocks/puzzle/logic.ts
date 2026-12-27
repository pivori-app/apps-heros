// Puzzle à permutation : chaque case contient une pièce ; l'objectif est de remettre
// les pièces dans l'ordre 1..n. Toute permutation est atteignable par échanges : pas de
// configuration insoluble. Aucun compte à rebours (§10.2).

/** order[position] = numéro de la pièce (0-based). Résolu si order[i] === i. */
export type Order = number[];

export function isSolved(order: Order): boolean {
  return order.every((piece, pos) => piece === pos);
}

export function shuffled(n: number, rand: () => number = Math.random): Order {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (n > 1 && isSolved(a)) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

export function swapTiles(order: Order, i: number, j: number): Order {
  if (i === j) return order;
  const next = [...order];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
