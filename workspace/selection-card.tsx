'use client';
// What can be done with what is selected in a 3D view, in a card beside it in the view, so nothing has to be looked for:
// its name and one line about it, its main actions (a document to open, filled), the choices about it as full buttons
// ("In · Out", "This one: …", "All 3: …"), and along its foot the view's own tools (Hide, Zoom to, the details in the
// pane). The card follows the selection as the view turns: to its right, else its left, under it or over it, clear of
// the view's edges and its toolbar; while the selection fills the view or is out of it, the card waits in the top right.
// The host gives the selection's outline on screen (`around`, in the view's pixels) each time the view draws.
import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { buttonVariants } from './button';
import type { SelectionChoice } from './selection-panel';

/** Where the selection is on screen, in pixels from the view's top left. */
export type ViewerRect = { left: number; top: number; right: number; bottom: number };

const EDGE = 12, GAP = 14, TOP = 52, FOOT = 64;   // FOOT: the toolbar pill's room; TOP: under the hint button

/** Where the card goes: beside the selection if it fits, else in the top right corner. `right`: the room kept clear on
 *  the view's right (the frame's chip that brings a hidden pane back). Pure. */
export function placeCard(a: ViewerRect | null, w: number, h: number, W0: number, H: number, right = EDGE): { x: number; y: number } {
  const W = W0 - Math.max(0, right - EDGE), corner = { x: Math.max(EDGE, W - w - EDGE), y: TOP };
  if (!a || a.right < 0 || a.left > W || a.bottom < 0 || a.top > H) return corner;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
  const y = clamp((a.top + a.bottom) / 2 - h / 2, EDGE, H - FOOT - h), x = clamp(a.left, EDGE, W - w - EDGE);
  if (a.right + GAP + w <= W - EDGE) return { x: Math.max(EDGE, a.right + GAP), y };
  if (a.left - GAP - w >= EDGE) return { x: Math.min(W - w - EDGE, a.left - GAP - w), y };
  if (a.bottom + GAP + h <= H - FOOT) return { x, y: Math.max(EDGE, a.bottom + GAP) };
  if (a.top - GAP - h >= EDGE) return { x, y: Math.min(H - FOOT - h, a.top - GAP - h) };
  return corner;
}

function CardChoice({ c }: { c: SelectionChoice }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <span id={id} className="text-[11.5px] text-muted-foreground">{c.label}</span>
      <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-1">
        {c.choices.map(x => {
          const on = c.value === x.value;
          return (
            <button key={x.value} type="button" role="radio" aria-checked={on} title={x.label} onClick={() => c.onChange(x.value)}
              className={cn(buttonVariants({ variant: on ? 'default' : 'outline', size: 'sm' }), 'min-w-16 flex-1 basis-0 px-2.5 text-[12.5px]')}>
              <span className="truncate">{x.label}{on && c.mixed ? '*' : ''}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ViewerSelectionCard({ around, title, sub, actions, choices = [], tools, onClose, right, className }: {
  /** The selection's outline on screen; null: out of view (the card waits in the top right). */
  around: ViewerRect | null;
  title: ReactNode;
  /** One line under the name. */
  sub?: ReactNode;
  /** The main actions, as buttons (the one most wanted filled). */
  actions?: ReactNode;
  choices?: readonly SelectionChoice[];
  /** Along the foot: the view's own tools for it. */
  tools?: ReactNode;
  /** Given, a cross clears the selection. */
  onClose?: () => void;
  /** Pixels kept clear on the view's right (the chip that brings a hidden pane back); 12 by default. */
  right?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, box = el?.offsetParent as HTMLElement | null;
    if (!el || !box) return;
    const p = placeCard(around, el.offsetWidth, el.offsetHeight, box.clientWidth, box.clientHeight, right);
    el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
    el.style.visibility = 'visible';
  });
  return (
    <section ref={ref} aria-label="Selected" style={{ visibility: 'hidden' }}
      className={cn('absolute left-0 top-0 z-20 flex w-[min(296px,calc(100%-24px))] flex-col gap-2.5 rounded-surface border border-border bg-card/95 p-3 shadow-overlay', className)}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[13px] font-semibold leading-snug text-foreground [overflow-wrap:anywhere]">{title}</h2>
          {sub ? <p className="m-0 mt-0.5 line-clamp-3 text-[11.5px] leading-snug text-muted-foreground [overflow-wrap:anywhere]">{sub}</p> : null}
        </div>
        {onClose ? (
          <button type="button" aria-label="Clear the selection" title="Clear (Esc)" onClick={onClose}
            className="-mr-1 -mt-1 grid size-6 shrink-0 place-items-center rounded-tight text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-1.5">{actions}</div> : null}
      {choices.map(c => <CardChoice key={c.key} c={c} />)}
      {tools ? <div className="-mx-3 -mb-1 flex flex-wrap items-center gap-1 border-t border-border/60 px-2 pt-2">{tools}</div> : null}
    </section>
  );
}
