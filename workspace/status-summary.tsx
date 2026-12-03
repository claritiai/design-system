'use client';

/**
 * A docked results summary without a ratio, in the look of `DockedResultsSummary` (which shows "Governing —" without
 * one): the verdict in its tone and words, then a few label and value pairs (the option picked, how many options fit).
 * Layout only: the family passes every word and tone.
 */
import { STATUS_DOT, STATUS_TEXT, type StatusTone } from './status-tone';

export interface StatusSummaryProps {
  /** The verdict in words, and its tone. */
  label: string;
  tone: StatusTone;
  /** After the verdict: label and value pairs, the value in the mono face (a label may be empty). */
  items?: readonly { label: string; value: string }[];
}

export function StatusSummary({ label, tone, items = [] }: StatusSummaryProps) {
  return (
    <>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-foreground/70" data-testid="docked-verdict">
        <span className={`h-[7px] w-[7px] rounded-full ${STATUS_DOT[tone]}`} />
        <strong className={STATUS_TEXT[tone]}>{label}</strong>
      </span>
      {items.map((item) => (
        <span key={`${item.label}:${item.value}`} className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-foreground/70">
          {item.label}{item.label ? ' ' : ''}<strong className="font-mono text-foreground">{item.value}</strong>
        </span>
      ))}
    </>
  );
}
