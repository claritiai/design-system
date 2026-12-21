// What the PDF view loads (pdf-view.tsx), into an app's public folder as /pdf-viewer/: pdf.js's worker, character maps,
// standard fonts, colour profiles and image decoders, from the app's own `pdfjs-dist`. The worker must be the build the
// view's script comes from (the legacy one, for older browsers).
import { copyFileSync, cpSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';

/** @param {string} pub the app's public folder  @param {string} modules its node_modules */
export function copyPdfViewer(pub, modules) {
  const pdfjs = path.join(modules, 'pdfjs-dist');
  const into = path.join(pub, 'pdf-viewer');
  rmSync(into, { recursive: true, force: true });
  mkdirSync(into, { recursive: true });
  copyFileSync(path.join(pdfjs, 'legacy', 'build', 'pdf.worker.min.mjs'), path.join(into, 'pdf.worker.min.mjs'));
  for (const dir of ['cmaps', 'standard_fonts', 'iccs', 'wasm']) cpSync(path.join(pdfjs, dir), path.join(into, dir), { recursive: true });
}
