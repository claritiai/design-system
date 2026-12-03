/**
 * A status's tone, as `StatusRow` and `StatusSummary` draw it: the text and dot colour of each tone, in the status roles,
 * and the radio dot of a status row. Plain TypeScript, so Node runs it with the types stripped (tests/test_status.py).
 */

/** A status's tone: the status roles; the engineer's to decide in the assumed role, a note muted. */
export type StatusTone = 'pass' | 'fail' | 'warn' | 'open' | 'info';

/** A tone's text colour. */
export const STATUS_TEXT: Record<StatusTone, string> = {
  pass: 'text-status-pass',
  fail: 'text-status-fail',
  warn: 'text-status-warn',
  open: 'text-assumed',
  info: 'text-muted-foreground',
};

/** A tone's dot colour (an open result is the engineer's, never a pass). */
export const STATUS_DOT: Record<StatusTone, string> = {
  pass: 'bg-status-pass',
  fail: 'bg-status-fail',
  warn: 'bg-status-warn',
  open: 'bg-assumed',
  info: 'bg-muted-foreground',
};

/** A status row's radio dot: filled for the one picked, empty for one that can be picked, none for any other. */
export type StatusRowDot = 'picked' | 'pickable' | 'none';

export function statusRowDot(picked: boolean, pickable: boolean): StatusRowDot {
  return picked ? 'picked' : pickable ? 'pickable' : 'none';
}
