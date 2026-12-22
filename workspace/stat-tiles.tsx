// A result's few headline numbers, two to a line: what each is, then the number and its unit. One that needs a look is in
// the warn roles, and can be pressed to show what it counts. A long name wraps, and the numbers of a line stay level.
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';

export type StatTile = { key: string; label: ReactNode; value: ReactNode; unit?: ReactNode; warn?: boolean; onPress?: () => void };

export function StatTiles({ tiles, className }: { tiles: readonly StatTile[]; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-2', className)}>
      {tiles.map(t => {
        const look = cn('flex min-w-0 flex-col justify-between rounded-control border px-3 py-2 text-left', t.warn ? 'border-status-warn-border bg-status-warn-bg' : 'border-border bg-background');
        const inside = (
          <>
            <span className="text-[11.5px] text-muted-foreground [overflow-wrap:anywhere]">{t.label}</span>
            <span className={cn('truncate font-mono text-[15px] leading-6 tabular-nums', t.warn ? 'text-status-warn' : 'text-foreground')}>
              {t.value}{t.unit ? <span className="ml-1 text-[11.5px] text-muted-foreground">{t.unit}</span> : null}
            </span>
          </>
        );
        return t.onPress ? <button key={t.key} type="button" onClick={t.onPress} className={cn(look, 'outline-none hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/50')}>{inside}</button>
          : <div key={t.key} className={look}>{inside}</div>;
      })}
    </div>
  );
}
