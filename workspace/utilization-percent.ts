/**
 * A utilisation ratio (0.742 = 74.2 %) as the percent a part shows, so that 100 % always passes: up to its limit to the
 * nearest (0.883 reads 88, 0.996 reads 100), over its limit (a ratio above 1) rounded up, so a failing check reads above
 * 100 (1.001 and 1.003 read 101, 1.202 reads 121). The texts below keep places by the same rule: 1.0003 reads "100.1" %
 * at one place, never "100.0", and 1.003 reads "1.01" as a ratio at two, never "1.00". Every part that shows a
 * utilisation as a percent or a ratio takes it from here.
 *
 * A ratio within RATIO_NOISE above 1 is a rounding error, not a failure: 1 + 1e-12 reads 100. Above 1, a ratio within
 * RATIO_NOISE of a shown step is that step: arithmetic leaves 1.07 × 100 at 107.00000000000001, which reads 107.
 * Not a number and infinity are returned as they are.
 */
export const RATIO_NOISE = 1e-9;

/** The percent at `places` places (0 for whole, may be negative), by the rule above. */
function percentAt(ratio: number, places: number): number {
  const scale = 10 ** places;
  const steps = ratio * 100 * scale;
  if (!(ratio > 1 + RATIO_NOISE)) return Math.round(steps) / scale;
  return Math.max(100 * scale + 1, Math.ceil(steps - RATIO_NOISE * 100 * scale)) / scale;
}

/** The whole percent: 1.003 reads 101. One argument, so `ratios.map(utilizationPercent)` is safe. */
export function utilizationPercent(ratio: number): number {
  return percentAt(ratio, 0);
}

/** The percent as text with `places` places: 1.0003 at one place is "100.1". */
export function utilizationPercentText(ratio: number, places = 0): string {
  return percentAt(ratio, places).toFixed(places);
}

/** The ratio itself as text with `places` places: 1.003 at two places is "1.01", 0.996 is "1.00". */
export function utilizationRatioText(ratio: number, places = 2): string {
  return (percentAt(ratio, places - 2) / 100).toFixed(places);
}

/** How near its limit a part of a 3D view is, in the steps it is drawn in (viewer.css `--use-*`, docs/3d.md "Utilisation
 *  in the scene"), with the words its legend gives them: the nearest to its limit last, then what is over it. */
export type UtilizationBand = 'low' | 'mid' | 'high' | 'over';
export const UTILIZATION_BANDS: readonly { key: UtilizationBand; label: string; colour: string }[] = [
  { key: 'low', label: 'Under 60%', colour: '--use-low' },
  { key: 'mid', label: '60 to 89%', colour: '--use-mid' },
  { key: 'high', label: '90 to 100%', colour: '--use-high' },
  { key: 'over', label: 'Over 100%', colour: '--use-over' },
];

/** The step of a utilisation ratio (0.742 = 74.2 %), by the percent it reads, so the colour and the number agree. */
export function utilizationBand(ratio: number): UtilizationBand {
  const p = utilizationPercent(ratio);
  return p < 60 ? 'low' : p < 90 ? 'mid' : p <= 100 ? 'high' : 'over';
}
