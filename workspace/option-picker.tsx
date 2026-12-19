'use client';
// The design of a product shown now, as a card that opens onto the others to pick one of: one is shown at a time, and
// each in the list says what it amounts to (`totals`), so they are compared without showing each; what the one shown amounts
// to stands under the card (`StatTiles`). The one shown is renamed in place with the pencil. With one design there is
// nothing to open.
import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { NameEdit } from './name-edit';

export type PickerOption = { key: string; name: string;
  /** One quiet line: who made it and when. */
  sub?: ReactNode;
  /** What it amounts to ("1,415 kg of steel"). */
  totals?: ReactNode;
  /** It needs a look before it is used: a word or two, in amber. */
  flag?: ReactNode };

export function OptionPicker({ options, value, onPick, onRename, none = 'None shown', label, className }: {
  options: readonly PickerOption[];
  /** The one shown; null: none of them is. */
  value: string | null;
  onPick: (key: string) => void;
  onRename?: (key: string, name: string) => void;
  /** The card's words while none is shown. */
  none?: string;
  /** What the list is of, to a screen reader. */
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const now = options.find(o => o.key === value) ?? null, more = now ? options.length > 1 : options.length > 0;
  const lines = (o: PickerOption, listed: boolean) => (
    <>
      {listed && o.totals ? <span className="block truncate text-[12px] leading-snug tabular-nums text-foreground/80">{o.totals}</span> : null}
      {o.sub || o.flag ? (
        <span className="block truncate text-[11.5px] leading-snug text-muted-foreground">
          {o.flag ? <span className="font-medium text-status-warn">{o.flag}{o.sub ? ' · ' : ''}</span> : null}{o.sub}
        </span>
      ) : null}
    </>
  );
  return (
    <div className={cn('rounded-surface border border-border bg-card', className)}
      onKeyDown={e => { if (open && e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }}>
      <div className="flex items-start gap-2 px-3 py-2.5">
        <div className="min-w-0 flex-1">
          {now ? (
            <>
              <NameEdit name={now.name} label={`Rename ${now.name}`} className="text-[13.5px] font-semibold text-foreground"
                onRename={onRename ? n => onRename(now.key, n) : undefined} />
              {lines(now, false)}
            </>
          ) : <span className="text-[13px] text-muted-foreground">{none}</span>}
        </div>
        {more ? (
          <button type="button" aria-expanded={open} aria-label={open ? `Close ${label}` : `Open ${label}`} onClick={() => setOpen(o => !o)}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-control px-1.5 text-[12px] tabular-nums text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
            {now ? `${options.indexOf(now) + 1} of ${options.length}` : options.length}
            <ChevronDown aria-hidden className={cn('size-3.5 transition-transform', open && 'rotate-180')} />
          </button>
        ) : null}
      </div>
      {open && more ? (
        <div role="radiogroup" aria-label={label} className="flex max-h-[min(22rem,50vh)] flex-col gap-0.5 overflow-y-auto border-t border-border p-1.5">
          {options.map(o => (
            <button key={o.key} type="button" role="radio" aria-checked={o === now} onClick={() => { setOpen(false); if (o !== now) onPick(o.key); }}
              className={cn('flex flex-col rounded-control px-2 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50', o === now ? 'bg-muted' : 'hover:bg-muted/60')}>
              <span className="block max-w-full truncate text-[13px] font-medium text-foreground">{o.name}</span>
              {lines(o, true)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
