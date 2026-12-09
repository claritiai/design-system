'use client';
// The designs a model holds, as a list the person picks one from: what a tool placed on the model (each of a run's
// alternatives a row of its own). A model that holds several products lists them by product (ProductDesigns): each
// product shown or hidden on its own with its check box, and one design of each shown at a time, so several products
// are seen together. A row is a design's name with one line under it (what made it and when), renamed in place with
// the pencil; under the row picked, its parts as chips, each shown or hidden on its own (a chip never turns another on
// or off), then what the app says about it (`details`: what it was placed around, and a DesignNote when that is not
// what is shown). A row or a chip stands out while what is selected in the view belongs to it.
import { Pencil } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../shell/cn';

export function DesignRow({ name, sub, checked, onPick, onRename, active, group, children, details, className }: {
  name: string;
  /** One line under the name: what made the design and when. */
  sub?: ReactNode;
  checked: boolean;
  onPick: () => void;
  /** Given, a pencil renames the design in place; an empty name gives the one it had first. */
  onRename?: (name: string) => void;
  /** What is selected in the view belongs to it. */
  active?: boolean;
  /** The list's name: one row of it is picked at a time. */
  group: string;
  /** The design's parts (PartChip), shown under the row while it is picked. */
  children?: ReactNode;
  /** Lines about it under its parts while it is picked, in the caption type: what it was placed around, a DesignNote. */
  details?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (draft != null) input.current?.select(); }, [draft != null]);   // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => { if (draft != null && draft.trim() !== name) onRename?.(draft.trim()); setDraft(null); };
  const keys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); save(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setDraft(null); }
  };
  return (
    <div data-active={active || undefined}
      className={cn('group/design rounded-control px-2 py-1.5', checked ? 'bg-muted' : 'hover:bg-muted/60',
        active && 'ring-1 ring-inset ring-foreground/60', className)}>
      <div className="flex items-start gap-2">
        <input id={id} type="radio" name={group} checked={checked} onChange={onPick} className="m-0 mt-[3px] size-3.5 shrink-0" />
        <div className="min-w-0 flex-1">
          {draft != null ? (
            <input ref={input} aria-label="Name of the design" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={keys} onBlur={save}
              className="h-6 w-full rounded-tight border border-border bg-card px-1.5 text-[12.5px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50" />
          ) : (
            <label htmlFor={id} className="block cursor-pointer truncate text-[12.5px] font-medium leading-6 text-foreground">{name}</label>
          )}
          {sub ? <label htmlFor={id} className="block cursor-pointer truncate text-[11.5px] leading-tight text-muted-foreground">{sub}</label> : null}
        </div>
        {onRename && draft == null ? (
          <button type="button" aria-label={`Rename ${name}`} title="Rename" onClick={() => setDraft(name)}
            className={cn('grid size-6 shrink-0 place-items-center rounded-tight text-muted-foreground hover:bg-card hover:text-foreground focus-visible:opacity-100',
              checked ? 'opacity-100' : 'opacity-0 group-hover/design:opacity-100')}>
            <Pencil className="size-3" />
          </button>
        ) : null}
      </div>
      {checked && children ? <div className="mt-1.5 flex flex-wrap gap-1 pl-[22px]">{children}</div> : null}
      {checked && details ? <div className="mt-1.5 flex flex-col items-stretch gap-1.5 pl-[22px] text-[11.5px] leading-snug text-muted-foreground">{details}</div> : null}
    </div>
  );
}

/** One product's designs in a list of several products: one line with a check box that shows or hides the product, its
 *  name and on the right `summary` (how many designs it has; while hidden, the design it would show), then, while it is
 *  shown, its designs (DesignRow, one picked, their `group` the product's own). Products never turn each other on or
 *  off; the app keeps one design of each shown. */
export function ProductDesigns({ name, shown, onShow, summary, active, children, className }: {
  name: string;
  shown: boolean;
  onShow: (shown: boolean) => void;
  summary?: ReactNode;
  /** What is selected in the view belongs to one of its designs. */
  active?: boolean;
  /** Its designs, under the line while it is shown. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div data-active={active || undefined} className={cn('rounded-control border', shown ? 'border-border bg-card' : 'border-transparent', className)}>
      <label className="flex cursor-pointer select-none items-center gap-2 rounded-control px-2 py-1.5 hover:bg-muted/60">
        <input type="checkbox" checked={shown} onChange={e => onShow(e.target.checked)} className="m-0 size-3.5 shrink-0" />
        <span className={cn('min-w-0 truncate text-[12.5px] leading-6', shown ? 'font-medium text-foreground' : 'text-muted-foreground')}>{name}</span>
        {summary != null ? <span className="ml-auto min-w-0 truncate text-[11.5px] text-muted-foreground">{summary}</span> : null}
      </label>
      {shown && children ? <div className="flex flex-col gap-0.5 px-1 pb-1">{children}</div> : null}
    </div>
  );
}

/** Under a design picked, what needs a look before it is used or exported, in the warn roles: its title ("Not designed
 *  together"), a line or two saying why, and the actions it leads to under them (buttons). */
export function DesignNote({ title, children, actions, className }: {
  title: ReactNode; children?: ReactNode; actions?: ReactNode; className?: string;
}) {
  return (
    <div role="status" className={cn('flex flex-col items-start gap-1.5 rounded-control border border-status-warn-border bg-status-warn-bg px-2.5 py-2 text-[12px] leading-snug text-foreground', className)}>
      <span className="font-medium text-status-warn">{title}</span>
      {children}
      {actions ? <div className="flex flex-wrap gap-1.5">{actions}</div> : null}
    </div>
  );
}

/** One part of a design (its pieces of one status, say), shown or hidden on its own: its swatch, words and count. */
export function PartChip({ label, swatch, count, on, onChange, active }: {
  label: ReactNode; swatch?: string; count?: ReactNode; on: boolean; onChange: (on: boolean) => void;
  /** What is selected in the view is one of its pieces. */
  active?: boolean;
}) {
  return (
    <button type="button" aria-pressed={on} onClick={() => onChange(!on)} data-active={active || undefined}
      className={cn('inline-flex max-w-full items-center gap-1.5 rounded-control border px-2 py-[3px] text-[11.5px] transition-colors',
        on ? 'border-foreground/25 bg-card text-foreground' : 'border-dashed border-border bg-transparent text-muted-foreground hover:text-foreground',
        active && 'ring-1 ring-foreground/60')}>
      {swatch ? <span aria-hidden className={cn('size-2.5 shrink-0 rounded-xs border border-border', !on && 'opacity-35')} style={{ background: swatch }} /> : null}
      <span className="min-w-0 truncate">{label}</span>
      {count != null ? <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{count}</span> : null}
    </button>
  );
}
