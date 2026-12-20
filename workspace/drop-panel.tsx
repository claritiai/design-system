'use client';
// A button that opens a panel under it: the menus of a path bar (`look="path"`, plain words; `strong` for the one that
// says where the person is; `look="pill"` for the last, outlined), and a bar's or a view's own (`look="outline"`, Share,
// Layers). The panel holds whatever the app puts in it (MenuRow, ToggleRow, a form) and stays open while the person works
// in it; Escape, a click elsewhere or the app (`close`, given to a function child) closes it. It lines up with the
// button's left edge (`align="end"`: its right edge) and moves over where it would leave the window, so it is whole in a
// narrow pane too. `onOpen` runs each time it opens, for what is read only then.
import { ChevronDown } from 'lucide-react';
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { buttonVariants } from './button';
import { useDismissOnOutsideClick } from './use-dismiss-on-outside-click';

const LOOK = {
  path: 'inline-flex h-8 min-w-0 items-center gap-1 rounded-control px-2 text-[13.5px] text-foreground/75 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50',
  pill: 'inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[13.5px] font-semibold text-foreground outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50',
  outline: cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'bg-card text-[13px]'),
};
const MARGIN = 8;   // kept clear between the panel and the window's edge

/** How far a panel at `left`, `width` wide, moves so it stays whole in a window `room` wide. Pure. */
export function keepInside(left: number, width: number, room: number, margin = MARGIN): number {
  if (left < margin) return margin - left;
  const over = left + width - (room - margin);
  return over > 0 ? -Math.min(over, left - margin) : 0;
}

/** A list a control in the panel opens is drawn on the page itself (SelectContent), yet a click in it is one in the panel. */
const inOwnList = (t: EventTarget | null) => t instanceof Element && !!t.closest('[data-slot="select-content"]');

export function DropPanel({ label, children, look = 'outline', strong, align = 'start', width = 280, title, onOpen, className, 'aria-label': ariaLabel }: {
  label: ReactNode;
  /** What the panel holds; a function is given `close`. */
  children: ReactNode | ((close: () => void) => ReactNode);
  look?: keyof typeof LOOK;
  /** In a path: where the person is. */
  strong?: boolean;
  align?: 'start' | 'end';
  /** The panel's width in pixels (never wider than the window). */
  width?: number;
  /** The button's words on hover (a name cut short). */
  title?: string;
  onOpen?: () => void;
  className?: string;
  'aria-label'?: string;
}) {
  const [open, setOpen] = useState(false), [shift, setShift] = useState(0);
  const root = useRef<HTMLSpanElement>(null), panel = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  // the keyboard goes back to the button, unless what closed the panel has put it somewhere else
  const close = useCallback(() => { if (panel.current?.contains(document.activeElement)) button.current?.focus(); setOpen(false); }, []);
  useDismissOnOutsideClick(open, root, close, inOwnList);
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const at = root.current?.getBoundingClientRect(), w = panel.current?.offsetWidth;
      if (at && w) setShift(keepInside(align === 'end' ? at.right - w : at.left, w, window.innerWidth));
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open, align]);
  return (
    <span ref={root} className={cn('relative inline-flex min-w-0', className)}>
      <button ref={button} type="button" aria-expanded={open} aria-label={ariaLabel} title={title}
        onClick={() => { if (!open) onOpen?.(); setOpen(o => !o); }}
        className={cn(LOOK[look], strong && 'font-semibold text-foreground', open && look !== 'outline' && 'bg-muted text-foreground')}>
        <span className="flex min-w-0 items-center gap-1.5 truncate">{label}</span>
        <ChevronDown aria-hidden className={cn('size-3.5 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open ? (
        <div ref={panel} style={{ width: `min(${width}px, calc(100vw - ${2 * MARGIN}px))`, transform: shift ? `translateX(${Math.round(shift)}px)` : undefined }}
          className={cn('absolute top-full z-30 mt-1.5 flex max-h-[min(34rem,calc(100dvh-5rem))] flex-col overflow-y-auto rounded-surface border border-border bg-card p-1.5 shadow-overlay',
            align === 'end' ? 'right-0' : 'left-0')}>
          {typeof children === 'function' ? children(close) : children}
        </div>
      ) : null}
    </span>
  );
}
