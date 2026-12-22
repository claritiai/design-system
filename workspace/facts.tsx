// What is known about something, as label and value pairs in two columns: the labels muted, the values in the data
// face so figures line up. A value may wrap anywhere (an id, a long name). `lead` puts the first value larger, as the
// name of what the list describes. `framed` is for a few values that are words beside cards (what a result was made with):
// one frame in the look of the tiles (StatTiles), a line per pair with a thin rule between, the value on the right in the
// text face, so a short label leaves its value the room.
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';

export function Facts({ rows, lead, framed, className }: {
  rows: readonly (readonly [string, ReactNode])[];
  lead?: boolean;
  framed?: boolean;
  className?: string;
}) {
  if (framed) return (
    <dl className={cn('m-0 flex flex-col divide-y divide-border/60 rounded-control border border-border bg-background px-3 py-0.5 text-[12.5px] leading-snug', className)}>
      {rows.map(([label, value], i) => (
        <div key={i} className="flex items-baseline justify-between gap-4 py-1.5">
          <dt className="max-w-[55%] shrink-0 text-muted-foreground [overflow-wrap:anywhere]">{label}</dt>
          <dd className={cn('m-0 min-w-0 text-balance text-right tabular-nums text-foreground [overflow-wrap:anywhere]', lead && i === 0 && 'text-[14px] font-semibold')}>{value}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <dl className={cn('grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[12.5px]', className)}>
      {rows.map(([label, value], i) => (
        <div key={i} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className={cn('m-0 min-w-0 [overflow-wrap:anywhere]', lead && i === 0 ? 'text-[14px] font-semibold text-foreground' : 'font-mono text-[12px] tabular-nums text-foreground')}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
