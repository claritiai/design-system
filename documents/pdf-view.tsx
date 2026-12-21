'use client';
import { ExternalLink, Minus, Plus } from 'lucide-react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PdfFile } from './pdf-page.mjs';

// A PDF, opened at a page and scrolled from there, filling the flex column it is in. pdf.js draws it, not the browser's
// own PDF viewer, which does not run in a sandboxed frame. Its worker, fonts and decoders are served from /pdf-viewer/
// (copy-pdf-viewer.mjs). A page is drawn only while it is near the view.
const ASSETS = '/pdf-viewer/';
const GAP = 12;
const PAGE_MAX = 900; // a portrait page's width at 100 %; a landscape page or a spread takes the panel's
const ZOOMS = [1, 1.25, 1.5, 2, 3];

type Loaded = { doc: PDFDocumentProxy; ratios: number[] }; // each page's height over its width

let library: Promise<typeof import('pdfjs-dist')> | null = null;
const pdfjs = () => (library ??= import('pdfjs-dist/legacy/build/pdf.mjs').then((lib) => {
  lib.GlobalWorkerOptions.workerSrc = `${ASSETS}pdf.worker.min.mjs`;
  return lib;
}));

function usePdf(url: string) {
  const [state, setState] = useState<Loaded | 'failed' | null>(null);
  useEffect(() => {
    let left = false;
    let destroy = () => {};
    (async () => {
      const lib = await pdfjs();
      if (left) return;
      const task = lib.getDocument({ url, cMapUrl: `${ASSETS}cmaps/`, standardFontDataUrl: `${ASSETS}standard_fonts/`, iccUrl: `${ASSETS}iccs/`, wasmUrl: `${ASSETS}wasm/` });
      destroy = () => void task.destroy();
      const doc = await task.promise;
      const ratios = await Promise.all(Array.from({ length: doc.numPages }, async (_, i) => {
        const { width, height } = (await doc.getPage(i + 1)).getViewport({ scale: 1 });
        return height / width;
      }));
      if (!left) setState({ doc, ratios });
    })().catch(() => { if (!left) setState('failed'); });
    return () => { left = true; destroy(); };
  }, [url]);
  return state;
}

function Page({ doc, n, width, height, cited }: { doc: PDFDocumentProxy; n: number; width: number; height: number; cited: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: box.current!.closest('[data-pdf]'), rootMargin: '800px 0px' });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  // Each drawing gets a canvas of its own, shown once it is done: pdf.js refuses a canvas an earlier drawing still holds,
  // and the page keeps what it showed until the sharper one is there.
  useEffect(() => {
    const host = box.current!;
    if (!near) { host.replaceChildren(); return; }
    let left = false;
    let task: RenderTask | null = null;
    (async () => {
      const page = await doc.getPage(n);
      if (left) return;
      const viewport = page.getViewport({ scale: (width / page.getViewport({ scale: 1 }).width) * Math.min(window.devicePixelRatio || 1, 2) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.className = 'block size-full';
      task = page.render({ canvas, viewport });
      await task.promise;
      if (!left) host.replaceChildren(canvas);
    })().catch(() => {}); // cancelled: the page went out of view or changed size
    return () => { left = true; task?.cancel(); };
  }, [doc, n, near, width]);
  return (
    <div ref={box} data-page={n} role="img" aria-label={`Page ${n}`} style={{ width, height }}
      className={`mx-auto bg-white shadow-sm ${cited ? 'outline outline-2 outline-status-warn-border' : ''}`} />
  );
}

type Shown = { file: PdfFile; page: number | null; at?: number };

/** `page` is the PDF page to open at (null: the start); a change of `at` goes back to it. Another file starts afresh, so
 *  no page of the one before it shows under its title. */
export function PdfView(props: Shown) {
  return <Viewer key={props.file.url} {...props} />;
}

function Viewer({ file, page, at = 0 }: Shown) {
  const pdf = usePdf(file.url);
  const scroller = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  const [zoom, setZoom] = useState(0);
  const [current, setCurrent] = useState(page ?? 1);
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setRoom(Math.floor(e.contentRect.width)));
    watch.observe(scroller.current!);
    return () => watch.disconnect();
  }, []);
  const loaded = pdf && pdf !== 'failed' && room ? pdf : null;
  const widthOf = (ratio: number) => Math.round((ratio > 1 ? Math.min(room, PAGE_MAX) : room) * ZOOMS[zoom]);

  // To the cited page once the pages have their sizes, and again when it is picked again.
  const ready = !!loaded;
  const pageAt = (n: number) => scroller.current?.querySelector<HTMLElement>(`[data-page="${n}"]`) ?? null;
  useLayoutEffect(() => {
    const el = ready ? pageAt(page ?? 1) : null;
    if (el) scroller.current!.scrollTop = el.offsetTop - GAP;
  }, [ready, page, at]);
  // A change of width keeps the place: the same page, as far down it.
  const place = useRef({ n: page ?? 1, down: 0 });
  useLayoutEffect(() => {
    const el = ready ? pageAt(place.current.n) : null;
    if (el) scroller.current!.scrollTop = el.offsetTop + place.current.down * el.offsetHeight - GAP;
  }, [ready, room, zoom]);
  const scrolled = () => {
    const box = scroller.current!;
    const pages = [...box.querySelectorAll<HTMLElement>('[data-page]')];
    const top = pages.findLast((p) => p.offsetTop - GAP <= box.scrollTop) ?? pages[0];
    if (!top) return;
    place.current = { n: Number(top.dataset.page), down: (box.scrollTop + GAP - top.offsetTop) / top.offsetHeight };
    const middle = pages.findLast((p) => p.offsetTop <= box.scrollTop + box.clientHeight / 2) ?? top;
    setCurrent(Number(middle.dataset.page));
  };

  const button = 'inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-40';
  return (
    <>
      <div className="flex shrink-0 items-center gap-2 border-b border-border px-6 py-1.5 text-xs text-muted-foreground">
        <span className="min-w-0 truncate text-foreground">{file.title}</span>
        {loaded ? <span className="shrink-0 tabular-nums">Page {current} of {loaded.doc.numPages}</span> : null}
        <span className="ml-auto flex shrink-0 items-center gap-1">
          <button type="button" aria-label="Zoom out" disabled={!zoom} onClick={() => setZoom(zoom - 1)} className={button}><Minus className="size-3.5" aria-hidden /></button>
          <button type="button" aria-label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom(zoom + 1)} className={button}><Plus className="size-3.5" aria-hidden /></button>
          <a href={`${file.url}#page=${page ?? 1}`} target="_blank" rel="noreferrer" aria-label="Open the PDF in a new tab" className={button}><ExternalLink className="size-3.5" aria-hidden /></a>
        </span>
      </div>
      <div ref={scroller} data-pdf onScroll={scrolled} className="relative min-h-0 flex-1 overflow-auto bg-muted/40 p-3">
        {loaded ? (
          <div className="flex w-max min-w-full flex-col" style={{ gap: GAP }}>
            {loaded.ratios.map((ratio, i) => {
              const width = widthOf(ratio);
              return <Page key={i} doc={loaded.doc} n={i + 1} width={width} height={Math.round(width * ratio)} cited={i + 1 === page} />;
            })}
          </div>
        ) : <p className="p-3 text-sm text-muted-foreground">{pdf === 'failed' ? 'The document could not be shown here.' : 'Opening the document…'}</p>}
      </div>
    </>
  );
}
