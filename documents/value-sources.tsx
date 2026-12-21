'use client';
// Where the values of a view come from: a small link beside a value opens the PDF at the page, over the view, which
// stays as it was left. It fills the nearest positioned box around it, so the app puts it inside the box the view fills.
// The view places the links (useValueSource, value-source.ts); the app passes the documents this person may open.
import { FileText } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { pdfPage, type PdfFile } from './pdf-page.mjs';
import { PdfView } from './pdf-view';
import { SourceLinks, type SourceDocs, type SourceLink, type SourceRef } from './value-source';

/** The PDF page a value's source opens at, and what to call it; null for a document not held or a page it does not have. */
export function sourcePage(ref: SourceRef, docs: SourceDocs): { file: PdfFile; page: number; label: string; printed: string | null } | null {
  const doc = Object.hasOwn(docs, ref.tag) ? docs[ref.tag] : null;
  const page = doc && pdfPage(ref.page, doc.rule);
  return doc && page ? { file: doc.file, page, label: `${doc.name} p.${ref.page}`, printed: ref.printed ?? null } : null;
}

type Opened = NonNullable<ReturnType<typeof sourcePage>>;

export function ValueSources({ docs, back = 'Back to the calculation', children }: {
  docs: SourceDocs;
  /** What the way back is called. */
  back?: string;
  children: ReactNode;
}) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const from = useRef<HTMLElement | null>(null);
  const way = useRef<HTMLButtonElement>(null);
  const link = useMemo((): SourceLink | undefined => (Object.keys(docs).length ? function SourceLinkButton(ref) {
    const at = sourcePage(ref, docs);
    if (!at) return null;
    return (
      <button type="button" title={at.label} aria-label={`Source: ${at.label}`} onClick={(e) => { from.current = e.currentTarget; setOpened(at); }}
        className="inline-flex align-[-0.125em] text-muted-foreground hover:text-foreground">
        <FileText className="size-3" aria-hidden />
      </button>
    );
  } : undefined), [docs]);
  const close = () => { setOpened(null); from.current?.focus(); };
  useEffect(() => { if (opened) way.current?.focus(); }, [opened]);
  return (
    <>
      <SourceLinks.Provider value={link}>{children}</SourceLinks.Provider>
      {opened ? (
        // Over the workspace's pane too, which covers its viewer on a narrow window (workspace/frame.tsx).
        <div role="dialog" aria-label={opened.label} onKeyDown={(e) => { if (e.key === 'Escape') close(); }} className="absolute inset-0 z-40 flex flex-col bg-background">
          <div className="flex shrink-0 flex-wrap items-baseline gap-x-4 border-b border-border px-4 py-2.5 text-xs">
            <button ref={way} type="button" onClick={close} className="underline underline-offset-2">{back}</button>
            <span className="font-medium text-foreground">{opened.label}</span>
            {opened.printed ? <span className="text-muted-foreground">Printed as {opened.printed}</span> : null}
          </div>
          <PdfView file={opened.file} page={opened.page} />
        </div>
      ) : null}
    </>
  );
}
