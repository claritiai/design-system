'use client';
// The link from a value to the page of the document it was taken from, as a view asks for it. An app that shows
// documents wraps the view in ValueSources (value-sources.tsx), which gives the links; in an app that does not, or for a
// person who may not see the documents, there is no provider, useValueSource is undefined and the view shows none. This
// file loads no PDF reader, so an app without documents can use it as it is.
import { createContext, useContext, type ReactNode } from 'react';
import { pdfPage, type PageRule, type PdfFile } from './pdf-page.mjs';

/** Where a value was taken from: the document's tag, the page as printed, and what it prints where the value shown is
 *  that converted. */
export type SourceRef = { tag: string; page: string; printed?: string };

/** The documents a person may open, by tag: the name, how its printed pages run, and the PDF. */
export type SourceDocs = Record<string, { name: string; rule: PageRule; file: PdfFile }>;

export type SourceLink = (ref: SourceRef) => ReactNode;
export const SourceLinks = createContext<SourceLink | undefined>(undefined);

/** The link beside a value, for a view to place; undefined where none are shown. */
export const useValueSource = () => useContext(SourceLinks);

/** The PDF page a value's source opens at, and what to call it; null for a document not held or a page it does not have. */
export function sourcePage(ref: SourceRef, docs: SourceDocs): { file: PdfFile; page: number; label: string; printed: string | null } | null {
  const doc = Object.hasOwn(docs, ref.tag) ? docs[ref.tag] : null;
  const page = doc && pdfPage(ref.page, doc.rule);
  return doc && page ? { file: doc.file, page, label: `${doc.name} p.${ref.page}`, printed: ref.printed ?? null } : null;
}
