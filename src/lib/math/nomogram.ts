/**
 * Geometry of Fagan's nomogram (N Engl J Med 1975;293:257). Three equally spaced
 * vertical axes; a straight line through pre-test probability (left) and LR (middle)
 * meets the post-test probability (right). With "up" positive:
 *   left  u = −logit(pre)   (scale reversed: low probabilities at the top)
 *   mid   u = ln(LR) / 2
 *   right u = logit(post)
 * Collinearity holds because mid = (left + right) / 2.
 */
export const logit = (p: number) => Math.log(p / (1 - p));
export const expit = (x: number) => 1 / (1 + Math.exp(-x));

export const nomo = {
  preToU: (p: number) => -logit(p),
  uToPre: (u: number) => expit(-u),
  lrToU: (lr: number) => Math.log(lr) / 2,
  uToLr: (u: number) => Math.exp(2 * u),
  postToU: (p: number) => logit(p),
  uToPost: (u: number) => expit(u),
};

/** Post-test probability read where the line through (pre, LR) meets the right axis. */
export function nomogramPost(pre: number, lr: number): number {
  const uLeft = nomo.preToU(pre);
  const uMid = nomo.lrToU(lr);
  return nomo.uToPost(2 * uMid - uLeft);
}
