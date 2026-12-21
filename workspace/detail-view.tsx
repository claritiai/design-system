'use client';
// One unit of a design looked at closely beside its 3D view: one run or one panel, never two. A slim column on the left
// holds the way back, the 3D view itself made small (it still turns and zooms) and what to look at next; it folds to a
// strip. The middle is the unit: its name and its sheets, then the product's drawing of it with every product on it and
// how the load reaches it, what its marks mean, and the part picked in the drawing with why it is what it is and its
// values. The page's own right pane stays where it is.
//
// The 3D view is the frame's: the host passes it as `children` whether the view is open or not, so it is never mounted
// again; open, it moves into the column's small box and the host leaves its overlays out. The drawing is the product's
// SVG, the same one its sheet prints: elements marked `data-part` are its parts, picked by a click (or Enter), the one
// picked outlined everywhere it is drawn (in an elevation and in a section). It is drawn for paper, so it sits on white in
// either theme, as do its marks' swatches; it is fitted to the room and enlarged from there, since paper carries smaller
// words than a screen. Nothing in the markup runs, loads or leaves its box (quiet-svg.ts), and the words and values are
// the product's: this lays them out. What the page keeps over the view's right edge (the frame's chip that brings a
// hidden pane back, half way down) is given as `right`, and the drawing and its keys keep clear of it.
import { ChevronLeft, ChevronRight, FileText, Maximize, Minus, PanelLeft, Plus } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { buttonVariants } from './button';
import { MenuButton, type MenuItem } from './menu-button';
import { quietSvg } from './quiet-svg';
import { SegmentedControl } from './segmented-control';

/** A value of a part, against its limit where it has one; `status` colours it ("warn": near or over a limit). */
export type DetailFact = { label: string; value: ReactNode; status?: 'warn' | 'fail' };
/** A part of the unit, as the drawing marks it (`data-part` = `id`). The first is the unit as a whole: shown until another
 *  is picked, and not outlined. */
export type DetailPart = { id: string; title: string; sub?: ReactNode; why?: ReactNode; facts: readonly DetailFact[] };
/** What a mark in the drawing means: a small swatch of its kind, in the colours the drawing gives it. */
export type DetailKey = { label: ReactNode; mark: 'fill' | 'line' | 'dash' | 'hatch' | 'dot'; fill?: string; stroke?: string };

/** The column's width open and folded, and the small 3D view's box in it (px). */
export const DETAIL_COLUMN = 212;
export const DETAIL_RAIL = 44;
export const DETAIL_MINI = { left: 10, top: 50, width: 192, height: 188 } as const;

const COLOUR = /^#[0-9a-f]{3,8}$/i;

/** The drawing's ground and ink: paper, whatever the theme. */
const PAPER = 'bg-white text-stone-900 ring-1 ring-border';
/** The paper's padding around the drawing, and the room kept round the paper for its edge (px, both sides together). */
const PAPER_PAD = 24;
const ROOM_PAD = 4;
/** The room the zoom buttons take at the drawing's right (px: their width and the gap to the edge), kept clear on both
 *  sides of the paper fitted, so it stays in the middle and its corner is never under them. */
const ZOOM_ROOM = 34;
/** How much a press on a zoom button enlarges the drawing, and the most it is enlarged (1 is the whole of it fitted). */
const STEP = 1.4;
const MOST = 12;
/** How far the pointer moves before a press on the drawing drags it rather than picks a part (px). */
const DRAG = 4;
/** How near a part a click picks it: fitted to the room, a part may be drawn a few pixels small (px). */
const NEAR = 8;

function Swatch({ k }: { k: DetailKey }) {
  const fill = k.fill && COLOUR.test(k.fill) ? k.fill : '#eeece8';
  const stroke = k.stroke && COLOUR.test(k.stroke) ? k.stroke : 'currentColor';
  return (
    <svg aria-hidden width="18" height="14" viewBox="-1 -1 18 14" className={cn('shrink-0 rounded-[3px]', PAPER)}>
      {k.mark === 'fill' ? <rect x="1" y="2" width="14" height="8" fill={fill} stroke={stroke} strokeWidth="0.8" /> : null}
      {k.mark === 'line' ? <rect x="1" y="5" width="14" height="2.5" fill={k.fill && COLOUR.test(k.fill) ? fill : stroke} /> : null}
      {k.mark === 'dash' ? <rect x="5.5" y="1" width="5" height="10" fill="none" stroke={stroke} strokeWidth="0.9" strokeDasharray="2 1.2" /> : null}
      {k.mark === 'hatch' ? (
        <g fill="none" stroke={stroke} strokeWidth="0.9">
          <rect x="1" y="2" width="14" height="8" strokeDasharray="2 1.2" />
          <path d="M1 10 L9 2 M5 10 L13 2 M9 10 L15 4" strokeWidth="0.6" />
        </g>
      ) : null}
      {k.mark === 'dot' ? <circle cx="8" cy="6" r="3.5" fill={k.fill && COLOUR.test(k.fill) ? fill : stroke} /> : null}
    </svg>
  );
}

const ICON = cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'size-7 text-muted-foreground hover:text-foreground');
const ZOOM = 'grid size-6 place-items-center rounded-tight border border-border bg-card text-foreground shadow-sm hover:bg-muted';

/** Zoom in, zoom out and fit, one over the other in the corner of what they zoom. */
function ZoomButtons({ onIn, onOut, onFit, fit, className }: { onIn: () => void; onOut: () => void; onFit: () => void; fit: string; className?: string }) {
  return (
    <div className={cn('absolute z-10 flex flex-col gap-1', className)}>
      <button type="button" aria-label="Zoom in" title="Zoom in" onClick={onIn} className={ZOOM}><Plus aria-hidden className="size-3.5" /></button>
      <button type="button" aria-label="Zoom out" title="Zoom out" onClick={onOut} className={ZOOM}><Minus aria-hidden className="size-3.5" /></button>
      <button type="button" aria-label={fit} title={fit} onClick={onFit} className={ZOOM}><Maximize aria-hidden className="size-3.5" /></button>
    </div>
  );
}

/** The drawing: the product's SVG fitted to the room, its parts picked by a click or Enter, the one picked outlined; a
 *  a trackpad pinch, ctrl and the wheel or the buttons enlarge it where they point, and a drag moves it once it is larger than its room. */
function Drawing({ svg, parts, picked, onPick, label }: {
  svg: string; parts: readonly DetailPart[]; picked?: string; onPick?: (id: string) => void; label: string;
}) {
  const host = useRef<HTMLDivElement>(null), room = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState('');      // read in the browser alone: a page rendered on a server starts the same there
  useLayoutEffect(() => setHtml(quietSvg(svg)), [svg]);
  // the paper fitted to the room at the drawing's own proportions (its viewBox), so nothing of it is empty paper
  const ratio = useMemo(() => {
    const m = /viewBox="([^"]*)"/.exec(html), n = m ? m[1].trim().split(/[\s,]+/).map(Number) : [];
    return n.length === 4 && n[2] > 0 && n[3] > 0 ? n[2] / n[3] : null;
  }, [html]);
  const [fit, setFit] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = room.current;
    if (!el || !ratio) { setFit(null); return; }
    const size = () => {
      const w = el.offsetWidth - PAPER_PAD - ROOM_PAD - 2 * ZOOM_ROOM, h = el.offsetHeight - PAPER_PAD - ROOM_PAD;
      if (w > 0 && h > 0) { const s = Math.min(w, h * ratio); setFit({ w: s + PAPER_PAD, h: s / ratio + PAPER_PAD }); }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ratio]);
  // enlarged: what is under the pointer (or in the middle, for a button) stays where it is
  const [size, setSize] = useState(1);
  const held = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null);
  useLayoutEffect(() => { setSize(1); }, [html]);
  const enlarge = useCallback((by: number, at?: { x: number; y: number }) => {
    const el = room.current, paper = host.current?.getBoundingClientRect();
    if (!el || !paper?.width) return;
    const r = el.getBoundingClientRect(), { x, y } = at ?? { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const pad = PAPER_PAD / 2;   // the point on the drawing itself: the paper's margin does not grow with it
    held.current = { x, y, fx: (x - paper.left - pad) / (paper.width - PAPER_PAD), fy: (y - paper.top - pad) / (paper.height - PAPER_PAD) };
    setSize(s => Math.min(MOST, Math.max(1, s * by)));
  }, []);
  useLayoutEffect(() => {
    const el = room.current, paper = host.current?.getBoundingClientRect(), h = held.current;
    held.current = null;
    if (!el || !paper || !h) return;
    el.scrollLeft += paper.left + PAPER_PAD / 2 + h.fx * (paper.width - PAPER_PAD) - h.x;
    el.scrollTop += paper.top + PAPER_PAD / 2 + h.fy * (paper.height - PAPER_PAD) - h.y;
  }, [size]);
  useEffect(() => {        // the wheel alone scrolls, as everywhere; React's own listener could not keep the page from zooming
    const el = room.current;
    if (!el || !html) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      enlarge(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.01), { x: e.clientX, y: e.clientY });
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [html, enlarge]);
  // dragged by the mouse (a finger scrolls it already); the click that ends a drag picks nothing
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const press = (e: PointerEvent) => {
    const el = room.current;
    drag.current = el && size > 1 && e.button === 0 && e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false } : null;
  };
  const move = (e: PointerEvent) => {
    const d = drag.current, el = room.current;
    if (!d || !el || !(e.buttons & 1)) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < DRAG) return;
    if (!d.moved) { d.moved = true; el.setPointerCapture(e.pointerId); }
    el.scrollLeft = d.left + d.x - e.clientX;
    el.scrollTop = d.top + d.y - e.clientY;
  };
  const titles = useMemo(() => new Map(parts.map(p => [p.id, p.title])), [parts]);
  const whole = parts[0]?.id;
  useLayoutEffect(() => {
    const root = host.current?.querySelector('svg');
    if (!root) return;
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', label);
    root.style.width = '100%';
    root.style.height = '100%';
    root.style.overflow = 'visible';
    root.querySelectorAll('[data-detail-pick]').forEach(x => x.remove());
    const named = new Set<string>();       // a part drawn twice is one stop of the keyboard, where it is first
    for (const el of Array.from(root.querySelectorAll<SVGGraphicsElement>('[data-part]'))) {
      const id = el.getAttribute('data-part') ?? '';
      if (!titles.has(id)) continue;
      el.style.cursor = 'pointer';
      el.style.outline = 'none';
      if (named.has(id)) continue;
      named.add(id);
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', titles.get(id)!);
      el.setAttribute('aria-pressed', String(id === picked));
    }
    const to = root.getScreenCTM()?.inverse();
    for (const on of picked && picked !== whole ? Array.from(root.querySelectorAll<SVGGraphicsElement>(`[data-part="${CSS.escape(picked)}"]`)) : []) {
      const from = on.getScreenCTM(), o = on.getBBox();
      if (!to || !from || !(o.width || o.height)) continue;
      // its box in the drawing's own units, wherever the groups it is in put it
      const m = to.multiply(from);
      const at = [[o.x, o.y], [o.x + o.width, o.y], [o.x, o.y + o.height], [o.x + o.width, o.y + o.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
      const x = Math.min(...at.map(p => p.x)), y = Math.min(...at.map(p => p.y));
      const b = { x, y, width: Math.max(...at.map(p => p.x)) - x, height: Math.max(...at.map(p => p.y)) - y };
      const pad = Math.max(b.width, b.height) * 0.02 + 0.8;
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('data-detail-pick', '');
      r.setAttribute('x', String(b.x - pad));
      r.setAttribute('y', String(b.y - pad));
      r.setAttribute('width', String(b.width + 2 * pad));
      r.setAttribute('height', String(b.height + 2 * pad));
      r.setAttribute('rx', String(pad));
      r.setAttribute('fill', 'none');
      r.setAttribute('stroke', 'currentColor');
      r.setAttribute('stroke-width', '1.6');
      r.setAttribute('vector-effect', 'non-scaling-stroke');
      r.setAttribute('pointer-events', 'none');
      root.appendChild(r);
    }
  }, [html, picked, titles, whole, label]);
  const partOf = (t: EventTarget | null) => (t as Element | null)?.closest?.('[data-part]')?.getAttribute('data-part') ?? '';
  /** The part clicked; beside every part but the unit itself, the nearest one within reach. */
  const pickAt = (t: EventTarget | null, x: number, y: number) => {
    let id = partOf(t), least = NEAR;
    if (!titles.has(id) || id === whole) for (const el of Array.from(host.current?.querySelectorAll('svg [data-part]') ?? [])) {
      const own = el.getAttribute('data-part') ?? '', b = el.getBoundingClientRect();
      const far = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
      if (own !== whole && titles.has(own) && (b.width || b.height) && far < least) { id = own; least = far; }
    }
    if (titles.has(id)) onPick?.(id);
  };
  if (!html) return null;
  const paper = fit ? { width: (fit.w - PAPER_PAD) * size + PAPER_PAD, height: (fit.h - PAPER_PAD) * size + PAPER_PAD } : { width: '100%', height: '100%' };
  return (
    <div className="relative h-full w-full">
      <div ref={room} className={cn('flex h-full w-full p-0.5', size > 1 ? 'cursor-grab overflow-auto active:cursor-grabbing' : 'overflow-hidden')}
        onPointerDown={press} onPointerMove={move}>
        <div ref={host} className={cn('m-auto shrink-0 overflow-hidden rounded-tight p-3 shadow-sm [&_[data-part]:focus-visible]:opacity-80', PAPER)}
        style={paper}
        onClick={e => { if (!drag.current?.moved) pickAt(e.target, e.clientX, e.clientY); }}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const id = partOf(e.target); if (titles.has(id)) onPick?.(id); } }}
        // the product's markup, only what quiet-svg.ts names of it
        dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <ZoomButtons className="right-1.5 top-1.5" fit="Fit the drawing" onIn={() => enlarge(STEP)} onOut={() => enlarge(1 / STEP)} onFit={() => setSize(1)} />
    </div>
  );
}

export function DetailView({ open, children, back, nav, title, sub, drawn, sheets = [], drawing, loading, parts = [], picked, onPick,
  keys = [], hint, zoom, right, className }: {
  open: boolean;
  /** The 3D view, always: full size while the detail view is shut, in the column's small box while it is open. */
  children: ReactNode;
  /** The way back to the whole design ("Back to the building"). */
  back: { label: string; onBack: () => void };
  /** What to look at next, one at a time: its words ("To look at", "2 of 7 · L04-03") and the steps either way. */
  nav?: { label: string; sub?: string; onPrev?: () => void; onNext?: () => void; prevLabel?: string; nextLabel?: string };
  title: ReactNode;
  sub?: ReactNode;
  /** The drawings there are of this unit, one per product on it, where there are two or more: each product draws its own,
   *  and the one shown is picked here. */
  drawn?: { options: readonly { value: string; label: string }[]; value: string; onChange: (value: string) => void };
  /** The unit's sheets, each opened in a tab of its own: one per product on it, then everything on it. */
  sheets?: readonly MenuItem[];
  /** The product's drawing of the unit (SVG markup); none yet: `loading` says why. */
  drawing?: string | null;
  loading?: ReactNode;
  parts?: readonly DetailPart[];
  /** The part shown under the drawing; the first part when none is. */
  picked?: string;
  onPick?: (id: string) => void;
  keys?: readonly DetailKey[];
  /** One short line after the keys ("Click the run, the pier or an end"). */
  hint?: ReactNode;
  /** The small 3D view's zoom, as buttons over it (it also turns and zooms as the full view does). */
  zoom?: { onIn: () => void; onOut: () => void; onFit: () => void };
  /** Pixels kept clear on the view's right beside the drawing and its keys (the chip that brings a hidden pane back);
   *  none by default. */
  right?: number;
  className?: string;
}) {
  const [column, setColumn] = useState(true);
  useEffect(() => { if (open) setColumn(true); }, [open]);
  const part = parts.find(p => p.id === picked) ?? parts[0];
  const shown = open && column;
  return (
    <div className={cn('relative flex h-full min-h-0 w-full', className)}>
      {open ? (
        <aside aria-label="The whole design" className="flex shrink-0 flex-col border-r border-border bg-muted/40"
          style={{ width: column ? DETAIL_COLUMN : DETAIL_RAIL }}>
          {column ? (
            <div className="flex flex-col gap-2 p-2.5">
              <div className="flex h-8 items-center gap-1">
                <button type="button" onClick={back.onBack}
                  className="inline-flex min-w-0 flex-1 items-center gap-1 rounded-tight text-[12.5px] font-medium text-foreground hover:underline">
                  <ChevronLeft aria-hidden className="size-3.5 shrink-0" /><span className="truncate">{back.label}</span>
                </button>
                <button type="button" aria-label="Hide the side column" title="Hide the side column" onClick={() => setColumn(false)} className={ICON}>
                  <PanelLeft aria-hidden className="size-4" />
                </button>
              </div>
              <div aria-hidden style={{ height: DETAIL_MINI.height }} />
              {nav ? (
                <div className="flex items-center gap-1 rounded-surface border border-border bg-card px-2.5 py-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-semibold text-foreground">{nav.label}</div>
                    {nav.sub ? <div className="truncate text-[11.5px] text-muted-foreground" title={nav.sub}>{nav.sub}</div> : null}
                  </div>
                  <button type="button" aria-label={nav.prevLabel ?? 'Previous'} title={nav.prevLabel ?? 'Previous'} disabled={!nav.onPrev}
                    onClick={nav.onPrev} className={cn(ICON, 'disabled:opacity-40')}><ChevronLeft aria-hidden className="size-4" /></button>
                  <button type="button" aria-label={nav.nextLabel ?? 'Next'} title={nav.nextLabel ?? 'Next'} disabled={!nav.onNext}
                    onClick={nav.onNext} className={cn(ICON, 'disabled:opacity-40')}><ChevronRight aria-hidden className="size-4" /></button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1 py-2.5">
              <button type="button" aria-label="Show the side column" title="Show the side column" onClick={() => setColumn(true)} className={ICON}>
                <PanelLeft aria-hidden className="size-4" />
              </button>
              <button type="button" aria-label={back.label} title={back.label} onClick={back.onBack} className={ICON}>
                <ChevronLeft aria-hidden className="size-4" />
              </button>
            </div>
          )}
        </aside>
      ) : null}
      {open ? (
        <section aria-label="Detail" className="flex min-w-0 flex-1 flex-col bg-card">
          <div className="flex min-h-11 flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-border px-3.5 py-1.5">
            <div className="min-w-32 flex-1">
              <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{title}</h2>
              {sub ? <p className="m-0 truncate text-[11.5px] text-muted-foreground">{sub}</p> : null}
            </div>
            {drawn && drawn.options.length > 1 ? (
              <SegmentedControl size="sm" aria-label="Drawing of" options={drawn.options} value={drawn.value} onChange={drawn.onChange} />
            ) : null}
            {sheets.length ? (
              <MenuButton label={<><FileText aria-hidden className="size-3.5" />Sheets</>} items={sheets} side="bottom" align="end" size="sm" />
            ) : null}
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-3"
            style={right ? { paddingRight: Math.max(16, right + 4) } : undefined}>
            {drawing ? <Drawing svg={drawing} parts={parts} picked={part?.id} onPick={onPick} label={typeof title === 'string' ? title : 'Drawing'} />
              : <p className="m-0 text-[12.5px] text-muted-foreground">{loading}</p>}
          </div>
          {keys.length || hint ? (
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-3.5 pb-2.5 text-[12px] text-muted-foreground"
              style={right ? { paddingRight: Math.max(14, right) } : undefined}>
              {keys.map((k, i) => <span key={i} className="inline-flex items-center gap-1.5"><Swatch k={k} />{k.label}</span>)}
              {hint ? <span>{hint}</span> : null}
            </div>
          ) : null}
          {part ? (
            <div aria-live="polite" className="max-h-[42%] shrink-0 overflow-y-auto border-t border-border px-3.5 py-3">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <h3 className="m-0 text-[13px] font-semibold text-foreground">{part.title}</h3>
                {part.sub ? <span className="text-[12px] text-muted-foreground">{part.sub}</span> : null}
              </div>
              {part.why ? <p className="m-0 mt-1.5 text-[12.5px] leading-snug text-foreground/85">{part.why}</p> : null}
              {part.facts.length ? (
                <dl className="m-0 mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-4 gap-y-2">
                  {part.facts.map((f, i) => (
                    <div key={i} className="min-w-0">
                      <dt className="text-[11.5px] text-muted-foreground">{f.label}</dt>
                      <dd className={cn('m-0 font-mono text-[12px] tabular-nums [overflow-wrap:anywhere]',
                        f.status === 'warn' ? 'font-semibold text-status-warn' : f.status === 'fail' ? 'font-semibold text-status-fail' : 'text-foreground')}>
                        {f.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}
      <div className={cn(open ? 'absolute overflow-hidden rounded-surface border border-border bg-card' : 'absolute inset-0',
        open && !shown && 'invisible')}
        style={open ? DETAIL_MINI : undefined} title={shown ? 'Drag to turn' : undefined}>
        {children}
        {shown && zoom ? <ZoomButtons {...zoom} fit="Fit the selection" className="bottom-1.5 right-1.5" /> : null}
      </div>
    </div>
  );
}
