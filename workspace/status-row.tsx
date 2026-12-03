'use client';

/**
 * A status-only results row: one option of a selection (a product, a detail, a size) on one line, with its name or size,
 * a figure (its total, say) and its status in the status roles, no ratio and no bar, in the look of `ResultOptions`' rows
 * without the bar. An option that can be picked is a button with an empty radio dot; the one picked wears the filled dot
 * and the muted ground, picked or not pickable. Under the line, the family's own lines about it (`children`). Layout
 * only: the family passes every word and tone.
 */
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';
import { STATUS_TEXT, statusRowDot, type StatusTone } from './status-tone';

export { STATUS_TEXT, type StatusTone } from './status-tone';

export interface StatusRowProps {
  /** The option: its name, or its size where the size words name it. */
  title: string;
  /** A figure of the option at the end of the line, before its status (its total thickness, say); none where it has none. */
  detail?: string;
  /** The status in words, in its tone, at the end of the line. */
  status: string;
  tone: StatusTone;
  /** The option is the one picked (drawn). */
  picked?: boolean;
  /** Picks it; without it the line is not a button (it cannot be picked). */
  onPick?: () => void;
  /** Under the line: the family's lines about the option. */
  children?: ReactNode;
  testId?: string;
}

/** The radio dot: filled for the one picked, empty for one that can be picked, a blank of its width for any other. */
function Dot({ picked, pickable }: { picked: boolean; pickable: boolean }) {
  return (
    <span aria-hidden="true" data-testid="status-row-dot" data-dot={statusRowDot(picked, pickable)}
      className={cn('mt-[3px] inline-flex size-3 shrink-0 items-center justify-center rounded-full',
        picked ? 'border border-foreground' : pickable ? 'border border-muted-foreground/60 group-hover:border-foreground' : '')}>
      {picked && <span className="size-1.5 rounded-full bg-foreground" />}
    </span>
  );
}

export function StatusRow({ title, detail, status, tone, picked, onPick, children, testId }: StatusRowProps) {
  const line = (
    <>
      <Dot picked={!!picked} pickable={!!onPick} />
      <span className={cn('min-w-0 flex-1 text-[12px] leading-snug text-foreground', picked && 'font-medium')} data-testid="status-row-title">{title}</span>
      {detail && <span className="shrink-0 font-mono text-[11px] text-foreground/85" data-testid="status-row-detail">{detail}</span>}
      <span className={cn('w-[74px] shrink-0 text-right text-[10.5px] font-semibold', STATUS_TEXT[tone])} data-testid="status-row-status">{status}</span>
    </>
  );
  return (
    <div data-testid={testId} data-tone={tone} data-picked={picked ? 'true' : undefined}
      className={cn('rounded px-1.5 py-1', picked ? 'bg-muted' : 'border-b border-border/40 last:border-b-0')}>
      {onPick ? (
        <button type="button" aria-pressed={!!picked} onClick={onPick}
          className="group flex w-full items-start gap-2 rounded text-left hover:bg-muted/60">{line}</button>
      ) : (
        <div className="flex items-start gap-2">{line}</div>
      )}
      {children}
    </div>
  );
}
