import { mulberry32 } from './math/rng';

/** FNV-1a hash of a string, as an unsigned 32-bit integer. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Fixed for one page load, so an item keeps its order while you work on it but changes between visits. */
const SESSION_SALT = Math.floor(Math.random() * 2 ** 32);

/**
 * A permutation of 0..n−1 for displaying answer options, so the correct answer's position carries no cue.
 * Deterministic for a given key and salt.
 */
export function optionOrder(n: number, key: string, salt: number = SESSION_SALT): number[] {
  const rand = mulberry32((hashString(key) ^ salt) >>> 0);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
