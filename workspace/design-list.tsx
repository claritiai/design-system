'use client';
// The designs a model holds, as a list the person picks one from: what a tool placed on the model (each of a run's
// alternatives a row of its own). A model that holds several products lists them by product (ProductDesigns, a card per
// product with what needs a look in its line, ProductFlag): each product shown or hidden on its own with its check box,
// and one design of each shown at a time, so several products are seen together; a card's other designs are compact. A row is a design's name with one line under it (what made it and when), renamed in place with
// the pencil, and on every row, picked or not, what the design amounts to (`totals`: "1,415 kg of steel", "48 boxes"),
// so the designs are compared without picking each; under the row picked, its parts as chips, each shown or hidden on its own (a chip never turns another on
// or off), then what the app says about it (`details`: what it was placed around, and a DesignNote when that is not
// what is shown). A row or a chip stands out while what is selected in the view belongs to it.
import { ChevronRight, Pencil } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../shell/cn';

export function DesignRow({ name, sub, totals, checked, onPick, onRename, active, group, children, details, compact, className }: {
  name: string;
  /** One line under the name: what made the design and when. */
  sub?: ReactNode;
  /** One more line under the name on every row, picked or compact: what the design amounts to, as the app words it
   *  ("1,415 kg of steel · 312 m of support", "48 boxes"). */
  totals?: ReactNode;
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
  /** Not picked, on one line: its name, and what made it and when on the right (the other designs of a product card). */
  compact?: boolean;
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
            compact && !checked ? (
              <label htmlFor={id} className="flex cursor-pointer items-baseline gap-2 leading-6">
                <span className="min-w-[45%] flex-1 truncate text-[12.5px] text-foreground/85">{name}</span>
                {sub ? <span className="min-w-0 shrink truncate text-right text-[11.5px] text-muted-foreground">{sub}</span> : null}
              </label>
            ) : <label htmlFor={id} className="block cursor-pointer truncate text-[12.5px] font-medium leading-6 text-foreground">{name}</label>
          )}
          {sub && !(compact && !checked) ? <label htmlFor={id} className="block cursor-pointer truncate text-[11.5px] leading-tight text-muted-foreground">{sub}</label> : null}
          {totals ? <label htmlFor={id} className={cn('block cursor-pointer truncate text-[11.5px] leading-tight tabular-nums text-foreground/75',
            compact && !checked ? '-mt-0.5 pb-0.5' : 'mt-0.5')}>{totals}</label> : null}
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

/** One product in a list of several, as a card: a check box that shows or hides it, its name (the heading of its
 *  designs), and on the right while it is shown what needs a look in the design shown (`flags`, ProductFlag; else
 *  `summary`), while it is hidden the design it would show (`summary`). With `onOpenChange`, the name folds the card
 *  (a chevron); open and shown, its designs (DesignRow, one picked, their `group` the product's own) under a rule.
 *  Products never turn each other on or off; the app keeps one design of each shown. */
export function ProductDesigns({ name, shown, onShow, summary, flags, open = true, onOpenChange, active, children, className }: {
  name: string;
  shown: boolean;
  onShow: (shown: boolean) => void;
  summary?: ReactNode;
  /** What needs a look in the design shown (ProductFlag), in the card's line while it is shown. */
  flags?: ReactNode;
  /** Unfolded (its designs under it). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What is selected in the view belongs to one of its designs. */
  active?: boolean;
  /** Its designs, under the line while it is shown and open. */
  children?: ReactNode;
  className?: string;
}) {
  const folds = shown && !!onOpenChange;
  const right = shown ? (flags ?? summary) : summary;
  return (
    <div data-active={active || undefined}
      className={cn('rounded-surface border', shown ? 'border-border bg-card' : 'border-transparent', active && 'ring-1 ring-inset ring-foreground/60', className)}>
      {/* The name and its line share a row while both fit; in a narrow pane the line goes under the name, so the name
          keeps its room. The check box and the chevron stay on the name's line. */}
      <div className="flex items-start gap-2.5 px-2.5 py-2">
        <input type="checkbox" aria-label={`Show ${name}`} checked={shown} onChange={e => onShow(e.target.checked)} className="m-0 mt-[5px] size-3.5 shrink-0" />
        <button type="button" disabled={!folds} aria-expanded={folds ? open : undefined} onClick={() => onOpenChange?.(!open)}
          className="flex min-w-0 flex-1 items-start gap-2 rounded-tight text-left enabled:cursor-pointer disabled:cursor-default">
          <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2.5">
            <span className={cn('min-w-0 truncate text-[13.5px] leading-6', shown ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground')}>{name}</span>
            {right != null ? (
              <span className={cn('min-w-0', shown && flags ? 'flex flex-wrap items-center gap-x-2.5' : 'truncate text-[11.5px] leading-6 text-muted-foreground')}>{right}</span>
            ) : null}
          </span>
          {folds ? <ChevronRight aria-hidden className={cn('mt-[5px] size-3.5 shrink-0 text-muted-foreground transition-transform', open && 'rotate-90')} /> : null}
        </button>
      </div>
      {shown && open && children ? <div className="flex flex-col gap-0.5 border-t border-border px-1.5 py-1.5">{children}</div> : null}
    </div>
  );
}

/** In a product's line, one thing of its design shown that needs a look: its swatch, its count and its words ("16
 *  unresolved"), so a folded card still says it. */
export function ProductFlag({ swatch, count, label }: { swatch?: string; count: ReactNode; label: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11.5px] text-muted-foreground">
      {swatch ? <span aria-hidden className="size-2 shrink-0 rounded-full border border-border" style={{ background: swatch }} /> : null}
      <span className="font-mono tabular-nums text-foreground">{count}</span>
      {label}
    </span>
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
