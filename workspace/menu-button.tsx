'use client';
// One button that opens a short list of related actions ("Hide ▾": this, all like this, its layer), so a pane shows one
// control where it would otherwise show a row of them. Each item may name its key (H, Shift+L). The list opens above
// the button by default, for a button near the bottom of a pane, and lines up with its left edge (`align="end"`: its
// right edge, for a button at the right of a bar); Escape or a click outside closes it. A `heading` item is no action:
// it names the items under it (what they are of, and when), in the muted caption type. With `caret={false}` and an icon
// for its label (and `aria-label` saying what it holds), it is the "more" button at the end of a row.
import { ChevronDown } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { buttonVariants, type ButtonSize, type ButtonVariant } from './button';
import { useDismissOnOutsideClick } from './use-dismiss-on-outside-click';

export type MenuItem = { label: ReactNode; keys?: string; onSelect: () => void } | { heading: ReactNode };

export function MenuButton({ label, items, side = 'top', align = 'start', variant = 'outline', size = 'xs', caret = true, className, 'aria-label': ariaLabel }: {
  label: ReactNode; items: readonly MenuItem[]; side?: 'top' | 'bottom'; align?: 'start' | 'end'; variant?: ButtonVariant; size?: ButtonSize;
  /** The arrow after the label; leave it out for an icon alone. */
  caret?: boolean;
  className?: string;
  'aria-label'?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  useDismissOnOutsideClick(open, root, () => setOpen(false));
  return (
    <span ref={root} className={cn('relative inline-flex', className)}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={ariaLabel} disabled={!items.some(it => 'onSelect' in it)} onClick={() => setOpen(o => !o)}
        className={buttonVariants({ variant, size })}>
        {label}
        {caret ? <ChevronDown aria-hidden className={cn('size-3 text-muted-foreground transition-transform', open && 'rotate-180')} /> : null}
      </button>
      {open ? (
        <span role="menu" className={cn('absolute z-30 flex min-w-44 max-w-[min(26rem,calc(100vw-2rem))] flex-col rounded-surface border border-border bg-card p-1 shadow-overlay',
          side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1', align === 'end' ? 'right-0' : 'left-0')}>
          {items.map((it, i) => 'heading' in it ? (
            <span key={i} role="presentation" className={cn('px-2 pb-0.5 text-[11px] text-muted-foreground', i ? 'mt-1 border-t border-border/50 pt-2' : 'pt-1')}>
              {it.heading}
            </span>
          ) : (
            <button key={i} type="button" role="menuitem" onClick={() => { setOpen(false); it.onSelect(); }}
              className="flex items-center gap-3 rounded-tight px-2 py-1.5 text-left text-[12.5px] text-foreground hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none">
              <span className="min-w-0 flex-1">{it.label}</span>
              {it.keys ? <kbd className="font-mono text-[10.5px] text-muted-foreground">{it.keys}</kbd> : null}
            </button>
          ))}
        </span>
      ) : null}
    </span>
  );
}
