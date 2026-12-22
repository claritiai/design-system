'use client';
// What can be done with what is selected in a 3D view, in a small card beside it that follows it as the view turns, so it
// is seen where the person looks: its name and one line about it, the choices about it as full buttons ("In · Out",
// "This one: …", "All 3: …", the one it has now filled; their words whole, on two rows where one has no room), then its document as a filled icon (a calculation sheet: its
// words on hover), Detail (the unit it is part of, looked at closely), Hide, Zoom to, Details and a cross that clears
// the selection. `labelled` puts the unit first, as the filled button ("Open detail"), and says the document in words. The card is see-through, so what is near the selection still shows behind it; under the pointer or
// while it holds the focus it turns solid to be read and used. It goes right of the selection, else left of it, under it or over it, clear of the view's edges and its toolbar;
// while the selection fills the view or is out of it, it waits in the top right. The host gives the selection's outline
// on screen (`around`, in the view's pixels) each time the view draws.
import { Columns2, EyeOff, FileText, Focus, PanelRight, X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { buttonVariants } from './button';
import { MenuButton, type MenuItem } from './menu-button';
import type { SelectionChoice } from './selection-panel';

/** Where the selection is on screen, in pixels from the view's top left. */
export type ViewerRect = { left: number; top: number; right: number; bottom: number };

const EDGE = 12, GAP = 16, TOP = 52, FOOT = 64;   // FOOT: the toolbar pill's room; TOP: under the hint button

/** Where the card goes: beside the selection if it fits, else in the top right corner. `right`: the room kept clear on
 *  the view's right (the frame's chip that brings a hidden pane back). Pure. */
export function placeCard(a: ViewerRect | null, w: number, h: number, W0: number, H: number, right = EDGE): { x: number; y: number } {
  // the corner: under the hint button, raised in a short view so the card stays clear of the toolbar
  const W = W0 - Math.max(0, right - EDGE), corner = { x: Math.max(EDGE, W - w - EDGE), y: Math.max(EDGE, Math.min(TOP, H - FOOT - h)) };
  if (!a || a.right < 0 || a.left > W || a.bottom < 0 || a.top > H) return corner;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
  const y = clamp((a.top + a.bottom) / 2 - h / 2, EDGE, H - FOOT - h), x = clamp(a.left, EDGE, W - w - EDGE);
  if (a.right + GAP + w <= W - EDGE) return { x: Math.max(EDGE, a.right + GAP), y };
  if (a.left - GAP - w >= EDGE) return { x: Math.min(W - w - EDGE, a.left - GAP - w), y };
  if (a.bottom + GAP + h <= H - FOOT) return { x, y: Math.max(EDGE, a.bottom + GAP) };
  if (a.top - GAP - h >= EDGE) return { x, y: Math.min(H - FOOT - h, a.top - GAP - h) };
  return corner;
}

/** A choice's buttons, each as wide as its words, the row filled; those that do not fit go on the next row, so every
 *  answer is read whole (four long answers: two rows of two). Cut only where one is wider than the card. */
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
              className={cn(buttonVariants({ variant: on ? 'default' : 'outline', size: 'xs' }), 'min-w-14 max-w-full flex-auto px-2.5 text-[12.5px]')}>
              <span className="truncate">{x.label}{on && c.mixed ? '*' : ''}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const TOOL = buttonVariants({ variant: 'ghost', size: 'xs' });

export function ViewerSelectionCard({ around, title, sub, choices = [], doc, detail, hide, onZoom, onDetails, tools, onClose, right, labelled, className }: {
  /** The selection's outline on screen; null: out of view (the card waits in the top right). */
  around: ViewerRect | null;
  title: ReactNode;
  /** One line under the name (two at most, whole on hover when it is text). */
  sub?: ReactNode;
  choices?: readonly SelectionChoice[];
  /** Its document (a calculation sheet), opened in a tab of its own: a filled icon, `label` on hover. */
  doc?: { href: string; label: string };
  /** Given, Detail opens the unit it is part of (its run, its panel) in the detail view (`DetailView`); `label` on hover. */
  detail?: { label: string; onOpen: () => void };
  /** What Hide offers (this, all like this, its layer). */
  hide?: readonly MenuItem[];
  onZoom?: () => void;
  /** Given, Details opens the pane with its facts (while the pane is hidden). */
  onDetails?: () => void;
  /** More of the view's tools, after Details. */
  tools?: ReactNode;
  /** Given, a cross clears the selection. */
  onClose?: () => void;
  /** Pixels kept clear on the view's right (the chip that brings a hidden pane back); 12 by default. */
  right?: number;
  /** The unit first and filled ("Open detail"), then Details, Hide and the document by its words (its icon alone beside
   *  Details, where there is no room for them). */
  labelled?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [low, setLow] = useState(false);   // in the view's lower half: Hide's menu opens upwards
  useLayoutEffect(() => {
    const el = ref.current, box = el?.offsetParent as HTMLElement | null;
    if (!el || !box) return;
    const p = placeCard(around, el.offsetWidth, el.offsetHeight, box.clientWidth, box.clientHeight, right);
    el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
    el.style.visibility = 'visible';
    const l = p.y + el.offsetHeight / 2 > box.clientHeight / 2;
    if (l !== low) setLow(l);
  });
  const hasTools = doc || detail || hide?.length || onZoom || onDetails || tools;
  const line = cn(buttonVariants({ variant: 'outline', size: 'xs' }), 'bg-card/80'), words = labelled && !onDetails;
  const docLink = doc ? (
    <a href={doc.href} target="_blank" rel="noopener" title={doc.label} aria-label={doc.label}
      className={labelled ? cn(line, !words && 'px-2') : cn(buttonVariants({ size: 'icon-sm' }), 'mr-1 size-7')}>
      <FileText aria-hidden className={labelled ? 'size-3.5' : 'size-4'} />{words ? <span className="max-w-28 truncate">{doc.label}</span> : null}
    </a>
  ) : null;
  const details = onDetails ? (
    <button type="button" title="Details" onClick={onDetails} className={labelled ? line : TOOL}>
      <PanelRight aria-hidden className="size-3.5" />Details
    </button>
  ) : null;
  return (
    <section ref={ref} aria-label="Selected" style={{ visibility: 'hidden' }}
      className={cn('absolute left-0 top-0 z-20 flex w-[min(272px,calc(100%-24px))] flex-col gap-2 rounded-surface border border-border/70',
        'bg-card/55 p-2.5 shadow-overlay transition-[background-color,border-color] duration-150',
        'hover:border-border hover:bg-card/95 focus-within:border-border focus-within:bg-card/95', className)}>
      <div className="flex items-start gap-1.5">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 line-clamp-2 text-[13px] font-semibold leading-snug text-foreground [overflow-wrap:anywhere]"
            title={typeof title === 'string' ? title : undefined}>{title}</h2>
          {sub ? (
            <p className="m-0 mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-foreground/75 [overflow-wrap:anywhere]"
              title={typeof sub === 'string' ? sub : undefined}>{sub}</p>
          ) : null}
        </div>
        {onClose ? (
          <button type="button" aria-label="Clear the selection" title="Clear (Esc)" onClick={onClose}
            className="-mr-1 -mt-1 grid size-6 shrink-0 place-items-center rounded-tight text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>
      {choices.map(c => <CardChoice key={c.key} c={c} />)}
      {hasTools ? (
        <div className={cn('flex flex-wrap items-center', labelled ? 'gap-1.5' : '-mx-1 gap-0.5')}>
          {labelled ? null : docLink}
          {detail && labelled ? (
            <button type="button" title={detail.label} onClick={detail.onOpen} className={buttonVariants({ size: 'xs' })}>Open detail</button>
          ) : detail ? (
            <button type="button" title={detail.label} onClick={detail.onOpen} className={TOOL}>
              <Columns2 aria-hidden className="size-3.5" />Detail
            </button>
          ) : null}
          {labelled ? details : null}
          {hide?.length ? (
            <MenuButton label={<><EyeOff aria-hidden className="size-3.5" />Hide</>} items={hide} variant={labelled ? 'outline' : 'ghost'}
              side={low ? 'top' : 'bottom'} />
          ) : null}
          {onZoom ? (
            <button type="button" title="Zoom to" onClick={onZoom} className={TOOL}>
              <Focus aria-hidden className="size-3.5" />Zoom to
            </button>
          ) : null}
          {labelled ? docLink : details}
          {tools}
        </div>
      ) : null}
    </section>
  );
}
