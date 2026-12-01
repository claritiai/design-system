'use client';
// One button that opens a short list of related actions ("Hide ▾": this, all like this, its layer), so a pane shows one
// control where it would otherwise show a row of them. Each item may name its key (H, Shift+L). The list opens above
// the button by default, for a button near the bottom of a pane, and lines up with its left edge (`align="end"`: its
// right edge, for a button at the right of a bar); Escape or a click outside closes it.
import { ChevronDown } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { buttonVariants, type ButtonSize, type ButtonVariant } from './button';
import { useDismissOnOutsideClick } from './use-dismiss-on-outside-click';

export type MenuItem = { label: ReactNode; keys?: string; onSelect: () => void };

export function MenuButton({ label, items, side = 'top', align = 'start', variant = 'outline', size = 'xs', className }: {
  label: ReactNode; items: readonly MenuItem[]; side?: 'top' | 'bottom'; align?: 'start' | 'end'; variant?: ButtonVariant; size?: ButtonSize;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  useDismissOnOutsideClick(open, root, () => setOpen(false));
  return (
    <span ref={root} className={cn('relative inline-flex', className)}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} disabled={!items.length} onClick={() => setOpen(o => !o)}
        className={buttonVariants({ variant, size })}>
        {label}
        <ChevronDown aria-hidden className={cn('size-3 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open ? (
        <span role="menu" className={cn('absolute z-30 flex min-w-44 max-w-[min(26rem,calc(100vw-2rem))] flex-col rounded-surface border border-border bg-card p-1 shadow-overlay',
          side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1', align === 'end' ? 'right-0' : 'left-0')}>
          {items.map((it, i) => (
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
