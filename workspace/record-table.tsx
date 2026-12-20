// Records in groups, as one table: a heading per column, a line per group (its name and a quiet fact) and a row per
// record (its name as the link that opens it, with an icon; then a cell per column; then its actions). What a record opens
// under itself (a form, a question) takes the table's width. Below `sm` a row stacks: the name and its actions on one
// line, the cells under it, so nothing is cut or scrolled sideways.
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';

export type TableRecord = { key: string; name: ReactNode; icon?: ReactNode; cells: readonly ReactNode[]; actions?: ReactNode;
  /** Open under the record. */
  under?: ReactNode };
export type TableGroup = { key: string; title: ReactNode; meta?: ReactNode; actions?: ReactNode; records: readonly TableRecord[];
  /** Said where it has no records. */
  empty?: ReactNode };

export function RecordTable({ columns, groups, className }: {
  /** The first is the record's name; the rest are its cells, `narrow` ones as wide as their words and to the right. */
  columns: readonly { label: ReactNode; narrow?: boolean }[];
  groups: readonly TableGroup[];
  className?: string;
}) {
  const grid = { gridTemplateColumns: `minmax(9rem,1.1fr) ${columns.slice(1).map(c => (c.narrow ? '7.5rem' : 'minmax(0,2fr)')).join(' ')} 2.25rem` };
  return (
    <div role="table" className={cn('overflow-visible rounded-surface border border-border bg-card', className)}>
      <div role="row" style={grid} className="gap-3 rounded-t-surface bg-muted/60 px-3 py-2 text-[12px] text-muted-foreground max-sm:sr-only sm:grid">
        {columns.map((c, i) => <span key={i} role="columnheader" className={c.narrow ? 'text-right' : undefined}>{c.label}</span>)}
        <span role="columnheader"><span className="sr-only">More</span></span>
      </div>
      {groups.map((g, gi) => (
        <div key={g.key} role="rowgroup" className="group/table">
          <div className={cn('flex items-center gap-2 border-t border-border bg-muted/35 px-3 py-1.5 text-[12.5px]', !gi && 'max-sm:rounded-t-surface max-sm:border-t-0')}>
            <span className="flex min-w-0 items-center font-semibold text-foreground [overflow-wrap:anywhere]">{g.title}</span>
            {g.meta ? <span className="min-w-0 truncate text-muted-foreground">{g.meta}</span> : null}
            {g.actions ? <span className="ml-auto flex shrink-0 items-center">{g.actions}</span> : null}
          </div>
          {g.records.map(r => (
            <div key={r.key} className="border-t border-border">
              <div role="row" style={grid} className="relative flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2.5 sm:grid">
                <div role="cell" className="flex min-w-0 items-center gap-2.5 text-[13.5px] font-medium text-foreground max-sm:basis-[calc(100%-3rem)]">
                  {r.icon ? <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-control bg-muted text-muted-foreground [&_svg]:size-4">{r.icon}</span> : null}
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{r.name}</span>
                </div>
                {r.cells.map((c, i) => (
                  <div key={i} role="cell" className={cn('min-w-0 text-[12.5px] text-foreground [overflow-wrap:anywhere] max-sm:order-2', columns[i + 1]?.narrow ? 'sm:text-right' : 'max-sm:basis-full')}>{c}</div>
                ))}
                <div role="cell" className="flex justify-end max-sm:order-1">{r.actions}</div>
              </div>
              {r.under ? <div className="px-3 pb-3 pt-0.5">{r.under}</div> : null}
            </div>
          ))}
          {!g.records.length && g.empty ? <p className="m-0 border-t border-border px-3 py-2.5 text-[12.5px] text-muted-foreground">{g.empty}</p> : null}
        </div>
      ))}
    </div>
  );
}

/** How one thing of a record stands, in a word or two: done (a tick), under way, waiting for the person, or there. */
export function StatePill({ state, children, title }: { state: 'done' | 'doing' | 'needs' | 'plain'; children: ReactNode; title?: string }) {
  return (
    <span title={title} className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-[12px] leading-5',
      state === 'done' ? 'border-transparent bg-status-pass-bg text-foreground' : state === 'needs' ? 'border-status-warn-border bg-status-warn-bg text-foreground'
        : state === 'doing' ? 'border-transparent bg-muted text-foreground' : 'border-border text-muted-foreground')}>
      {state === 'plain' ? null : (
        <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', state === 'done' ? 'bg-status-pass' : state === 'needs' ? 'bg-status-warn' : 'bg-foreground/70')} />
      )}
      <span className="min-w-0 truncate">{children}</span>
    </span>
  );
}
