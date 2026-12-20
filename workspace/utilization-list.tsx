'use client';
// The units of a design nearest their limit (a wall, a run, a panel), the highest first: each one's step in the colour
// the 3D view draws it in, its name, which check governs, its percent. The first few show, the rest are asked for.
import { useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { UTILIZATION_BANDS, utilizationBand, utilizationPercent } from './utilization-percent';

export type UtilizationRow = {
  key: string; name: string;
  /** Its utilisation as a ratio (0.742 = 74.2 %). */
  use: number;
  /** Which check it comes from, in a few words. */
  governs?: string;
  /** The one selected in the view. */
  active?: boolean;
  onPress?: () => void;
};

const colourOf = (use: number) => `var(${UTILIZATION_BANDS.find(b => b.key === utilizationBand(use))!.colour})`;

export function UtilizationList({ title = 'Highest utilisation', rows, first = 5, more = 20, className }: {
  title?: ReactNode;
  /** Every unit, the highest first. */
  rows: readonly UtilizationRow[];
  /** How many show to start with, and how many more each time they are asked for. */
  first?: number; more?: number;
  className?: string;
}) {
  const [shown, setShown] = useState(first);
  const left = rows.length - shown;
  if (!rows.length) return null;
  return (
    <section aria-label={typeof title === 'string' ? title : undefined} className={cn('flex flex-col', className)}>
      <div className="flex items-baseline justify-between gap-2 px-1 pb-1.5 text-[12px] font-semibold text-muted-foreground">
        <span className="min-w-0 truncate">{title}</span>
        <span className="shrink-0 font-normal tabular-nums">{left > 0 ? `${shown.toLocaleString('en-GB')} of ${rows.length.toLocaleString('en-GB')}` : rows.length.toLocaleString('en-GB')}</span>
      </div>
      {rows.slice(0, shown).map(r => {
        const over = utilizationBand(r.use) === 'over';
        const inside = (
          <>
            <span aria-hidden className="size-3 shrink-0 rounded-[3px] border border-border" style={{ background: colourOf(r.use) }} />
            <span className="min-w-0 max-w-[52%] shrink-0 truncate text-[12.5px] font-medium text-foreground" title={r.name}>{r.name}</span>
            <span className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground" title={r.governs}>{r.governs}</span>
            <span className={cn('shrink-0 text-[12.5px] font-semibold tabular-nums', over ? 'text-status-warn' : 'text-foreground')}>{utilizationPercent(r.use)}%</span>
          </>
        );
        const look = cn('flex min-h-[30px] w-full items-center gap-2 border-t border-border/60 px-1 py-1 text-left', r.active && 'bg-muted');
        return r.onPress ? (
          <button key={r.key} type="button" aria-pressed={!!r.active} onClick={r.onPress}
            className={cn(look, 'outline-none hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50')}>{inside}</button>
        ) : <div key={r.key} className={look}>{inside}</div>;
      })}
      {left > 0 ? (
        <button type="button" onClick={() => setShown(n => n + more)}
          className="border-t border-border/60 px-1 py-1.5 text-left text-[12px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50">
          {`Show ${Math.min(more, left)} more`}
        </button>
      ) : null}
    </section>
  );
}
