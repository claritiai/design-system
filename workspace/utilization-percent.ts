/**
 * A utilisation ratio (0.742 = 74.2 %) as the whole percent a part shows, so that 100 % always passes: up to its limit
 * to the nearest (0.883 reads 88, 0.996 reads 100), over its limit (a ratio above 1) rounded up, so a failing check
 * reads 101 % at least (1.001 and 1.003 read 101, 1.202 reads 121). Every part that shows a utilisation as a whole
 * percent takes it from here.
 *
 * A ratio within RATIO_NOISE above 1 is a rounding error, not a failure: 1 + 1e-12 reads 100. Above 1, a ratio within
 * RATIO_NOISE of a whole percent is that percent: arithmetic leaves 1.07 × 100 at 107.00000000000001, which reads 107.
 * Not a number and infinity are returned as they are.
 */
export const RATIO_NOISE = 1e-9;

export function utilizationPercent(ratio: number): number {
  if (!(ratio > 1 + RATIO_NOISE)) return Math.round(ratio * 100);
  return Math.max(101, Math.ceil(ratio * 100 - RATIO_NOISE * 100));
}
