'use client';
// What the colours in a 3D view mean, bottom left over it: a title, then a line per colour with its count or length. A row
// can be pressed: to show or hide what it names (`on` says which it is), or to show it alone (`active` while it is). The
// title folds the card, so in a narrow view it is one line until asked for.
import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';

export type LegendRow = {
  key: string; label: ReactNode; colour: string; count?: ReactNode;
  /** Whether what it names is shown; left out: it is not a switch. */
  on?: boolean;
  /** The one row shown alone now, or what is selected belongs to it. */
  active?: boolean;
  onPress?: () => void;
  /** Its words on hover. */
  title?: string;
};

export function ViewerLegend({ title, rows, foot, defaultOpen = true, className }: {
  title: ReactNode; rows: readonly LegendRow[];
  /** One quiet line under the rows. */
  foot?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section aria-label={typeof title === 'string' ? title : 'Legend'}
      className={cn('absolute bottom-3 left-3 z-10 flex w-[min(236px,calc(100%-1.5rem))] flex-col rounded-control border border-border bg-card/95 shadow-raised', className)}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 rounded-control px-3 py-2 text-left text-[12px] font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
        <span className="min-w-0 flex-1 truncate">{title}</span>
        <ChevronDown aria-hidden className={cn('size-3.5 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open ? (
        <div className="max-h-[min(15rem,38vh)] overflow-y-auto px-1.5 pb-1.5">
          {rows.map(r => {
            const off = r.on === false;
            const inside = (
              <>
                <span aria-hidden className={cn('size-3 shrink-0 rounded-[3px] border border-border', off && 'opacity-30')} style={{ background: r.colour }} />
                <span className={cn('min-w-0 flex-1 leading-snug', off ? 'text-muted-foreground line-through decoration-border' : 'text-foreground')}>{r.label}</span>
                {r.count != null ? <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">{r.count}</span> : null}
              </>
            );
            const look = cn('flex w-full items-center gap-2 rounded-tight px-1.5 py-1 text-left text-[12px]', r.active && 'bg-muted ring-1 ring-inset ring-foreground/40');
            return r.onPress ? (
              <button key={r.key} type="button" title={r.title} aria-pressed={r.on ?? !!r.active} onClick={r.onPress}
                className={cn(look, 'outline-none hover:bg-muted/70 focus-visible:bg-muted/70')}>{inside}</button>
            ) : <div key={r.key} title={r.title} className={look}>{inside}</div>;
          })}
          {foot ? <p className="m-0 mt-1 border-t border-border/60 px-1.5 pb-0.5 pt-1.5 text-[11.5px] text-muted-foreground">{foot}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
