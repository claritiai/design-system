/**
 * A utilisation ratio (0.742 = 74.2 %) as the whole percent a part shows, always rounded up, so a percent never reads
 * against its verdict: a check over its limit (a ratio above 1) reads 101 % at least, never 100 %, and one that reads
 * 100 % or less is within its limit. Every part that shows a utilisation as a whole percent takes it from here.
 *
 * A ratio within RATIO_NOISE of a whole percent is that percent: arithmetic leaves 0.07 × 100 at 7.000000000000001,
 * which reads 7, not 8, and 1 + 1e-12 reads 100. A ratio of 0 reads 0, not -0. Not a number and infinity are returned
 * as they are.
 */
export const RATIO_NOISE = 1e-9;

export function utilizationPercent(ratio: number): number {
  return Math.ceil(ratio * 100 - RATIO_NOISE * 100) + 0;
}
