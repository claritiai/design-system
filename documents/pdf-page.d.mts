/** A PDF an app may show: its name, and the address the browser reads it from. */
export type PdfFile = { title: string; url: string };

/** How a PDF's printed page numbers run, for one whose numbers are not its pages counted from 1: `first` is the number
 *  printed on its first page ("12", or "02-01" in a chapter numbered 02-01, 02-02, …), from `spreads` on each PDF page
 *  holds two printed pages, and `printed` lists the pages of a PDF whose numbering follows no rule. */
export type PageRule = { first?: string; spreads?: string; printed?: Record<string, number> };

/** The page of the PDF that a printed page number is on; null for a number the PDF does not print. */
export function pdfPage(printed: string, rule: PageRule): number | null;
