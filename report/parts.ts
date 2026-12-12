/**
 * The parts a printed report is laid out with, on report.css's classes (docs/reports.md), and the document around them.
 * A family's report is its engine's data mapped onto these parts: facts, tables, the verdict, badges, a check worked out
 * step by step or with its formulas, a rule, a list, a callout, a picture and a titled section. `reportDocument` puts a
 * family's parts in the frame every report has (the title and what the check covers, the project, the family's
 * sections, the coverage, the basis and the disclaimer) with the host's words and stylesheets, so a report of any
 * family, printed by any host, reads as one document.
 *
 * Pure: strings in, a string out; no DOM, nothing read from disk, so it runs in a route handler, a job or a test. It
 * decides nothing and words nothing of its own: every label, value and verdict is the caller's. Text is escaped here;
 * HTML a part made is passed on as `html(...)`. Nothing on what it makes is fetched, and nothing runs unless the host
 * asks for the fit script: a formula is set here by KaTeX, whose stylesheet and fonts the host's stylesheet inlines.
 */
import katex from 'katex';
import { utilizationRatioText } from '../workspace/utilization-percent';

/** Text as HTML: escaped. */
export const esc = (text: string): string =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** HTML a part made (or the caller escaped), as opposed to text, which a part escapes. */
export type Html = { html: string };
export const html = (markup: string): Html => ({ html: markup });
const out = (content: string | Html) => (typeof content === 'string' ? esc(content) : content.html);

/** One labelled value: a project fact, an input, a figure of the summary. */
export type Fact = { label: string; value: string };

/** One labelled value of a `<dl class="facts">`. */
export const fact = (label: string | Html, value: string | Html): string => `<div><dt>${out(label)}</dt><dd>${out(value)}</dd></div>`;

/** Labelled values in a grid (`two` or `four` across; three by default). A row without a value is left out; nothing for none. */
export function facts(rows: readonly { label: string | Html; value: string | Html | null | undefined }[], across?: 'two' | 'four'): string {
  const shown = rows.filter((row): row is { label: string | Html; value: string | Html } => row.value != null && row.value !== '');
  return shown.length ? `<dl class="facts${across ? ` ${across}` : ''}">${shown.map((row) => fact(row.label, row.value)).join('')}</dl>` : '';
}

/** Labelled numbers right-aligned in the mono face (`<dl class="values">`), a check's values; a unit after its value. */
export function values(rows: readonly { label: string | Html; value: string | Html; unit?: string }[]): string {
  return rows.length ? `<dl class="values">${rows.map((row) => `<dt>${out(row.label)}</dt><dd>${out(row.value)}${row.unit ? ` ${esc(row.unit)}` : ''}</dd>`).join('')}</dl>` : '';
}

/** How a status reads: pass, fail, warn (assumed, provisional, to confirm), or neutral. */
export type Tone = 'pass' | 'fail' | 'warn' | null;

/** A status as a badge. */
export const badge = (tone: Tone, word: string): string => `<span class="badge${tone ? ` ${tone}` : ''}">${esc(word)}</span>`;

/** A tag beside a name (Governing, Proposed). */
export const tag = (word: string): string => `<span class="tag">${esc(word)}</span>`;

/** A muted line under a cell's value (where a value came from, why a size fails); nothing for none. */
export const why = (text: string | null | undefined): string => (text ? `<span class="why">${esc(text)}</span>` : '');

/** The verdict, once: its word, and a line after it. Pass reads plain; warn and fail take their tone. */
export const verdict = (tone: Tone, word: string, line?: string | null): string =>
  `<div class="verdict${tone && tone !== 'pass' ? ` ${tone}` : ''}"><strong>${esc(word)}</strong>${line && line !== word ? `<span>${esc(line)}</span>` : ''}</div>`;

/** A utilisation ratio as the apps show it (0.92), by the design system's rule (`utilizationRatioText`: 1.003 reads 1.01,
 *  never 1.00); a dash for none. */
export const ratio = (value: number | null | undefined, places = 2): string => (value != null && Number.isFinite(value) ? utilizationRatioText(value, places) : '—');

/** A cell: text, or HTML, with how it reads (a number right-aligned in the mono face, a mono value, a status, a step's working). */
export type Cell = string | Html | { content: string | Html; kind?: 'num' | 'mono' | 'status' | 'formula' | 'ref' };
/** A row: its cells, and a group's heading row or the row a check used. */
export type Row = { cells: readonly Cell[]; kind?: 'group' | 'used' };
/** A column's heading: its words, how its cells read and its width. */
export type Head = string | { text: string; kind?: 'num' | 'status'; width?: string };

const cellClass = (kind: string | undefined) => (kind ? ` class="${kind}"` : '');
function td(cell: Cell): string {
  if (typeof cell === 'string' || 'html' in cell) return `<td>${out(cell)}</td>`;
  return `<td${cellClass(cell.kind)}>${out(cell.content)}</td>`;
}

/** A table: its heads (none for a table of label and value rows), then its rows. Nothing for no rows. A group's row spans the table. */
export function table(head: readonly Head[], rows: readonly (Row | readonly Cell[])[], { cls = '', label = '' }: { cls?: string; label?: string } = {}): string {
  if (!rows.length) return '';
  const th = head.map((h) => (typeof h === 'string' ? `<th>${esc(h)}</th>`
    : `<th${cellClass(h.kind)}${h.width ? ` style="width: ${esc(h.width)};"` : ''}>${esc(h.text)}</th>`)).join('');
  const span = Math.max(head.length, ...rows.map((row) => (Array.isArray(row) ? row.length : (row as Row).cells.length)));
  const body = rows.map((row) => {
    const r: Row = Array.isArray(row) ? { cells: row as readonly Cell[] } : row as Row;
    if (r.kind === 'group' && r.cells.length === 1) {
      const cell = r.cells[0];
      return `<tr class="group"><td colspan="${span}">${out(typeof cell === 'object' && 'content' in cell ? cell.content : cell)}</td></tr>`;
    }
    return `<tr${r.kind ? ` class="${r.kind}"` : ''}>${r.cells.map(td).join('')}</tr>`;
  }).join('');
  return `${label ? `<p class="label">${esc(label)}</p>` : ''}<table class="table${cls ? ` ${cls}` : ''}">${head.length ? `<thead><tr>${th}</tr></thead>` : ''}<tbody>${body}</tbody></table>`;
}

/** One input row: the parameter, its value, where it came from (`origin`), its basis, and the section it sits under. */
export type InputRow = { label: string; value: string; origin: string; basis?: string | null; section?: string | null };

/** How inputs name where a value came from. A family whose engine words its sources passes its own. */
export const ORIGIN_WORDS: Readonly<Record<string, string>> = {
  stated: 'Stated', default: 'Default', assumed: 'Assumed', derived: 'Derived', chosen: 'Chosen', proposed: 'Proposed',
};
/** The origins a reader must look at: a value the check took that nobody stated. */
export const MARKED_ORIGINS: readonly string[] = ['default', 'assumed'];

/** The inputs a check used: the parameter, its value, where it came from (a marked origin as a warn badge, its basis
 *  under it), under their sections when there are several. */
export function inputsTable(rows: readonly InputRow[], { origins = ORIGIN_WORDS, marked = MARKED_ORIGINS, head = ['Parameter', 'Value', 'Source'] }:
  { origins?: Readonly<Record<string, string>>; marked?: readonly string[]; head?: readonly [string, string, string] } = {}): string {
  const source = (row: InputRow) => {
    const word = Object.prototype.hasOwnProperty.call(origins, row.origin) ? origins[row.origin] : row.origin;
    return `${marked.includes(row.origin) ? badge('warn', word) : esc(word)}${why(row.basis)}`;
  };
  const sections = [...new Set(rows.map((row) => row.section ?? ''))];
  const grouped = sections.length > 1;
  return table([{ text: head[0], width: '38%' }, head[1], { text: head[2], width: '34%' }], sections.flatMap((name) => [
    ...(grouped && name ? [{ cells: [name], kind: 'group' as const }] : []),
    ...rows.filter((row) => (row.section ?? '') === name).map((row): Cell[] => [row.label, { content: row.value, kind: 'mono' }, html(source(row))]),
  ]));
}

/** One display formula, set by KaTeX; LaTeX it cannot set stays as its text, so one bad formula never blanks a check. */
export function formula(latex: string): string {
  try {
    return `<div class="formula">${katex.renderToString(latex, { displayMode: true, throwOnError: true, output: 'html' })}</div>`;
  } catch {
    return `<div class="formula formula-error">${esc(latex)}</div>`;
  }
}

/** A formula inline in a line of text, set by KaTeX; as its text when it cannot be set. */
export function inlineFormula(latex: string): string {
  try {
    return katex.renderToString(latex, { displayMode: false, throwOnError: true, output: 'html' });
  } catch {
    return `<span class="mono">${esc(latex)}</span>`;
  }
}

/** A rule a check applies (its label over its body, a formula); `result` marks the rule with the check's numbers in it. */
export const rule = (label: string, body: string, result = false): string =>
  `<div class="rule${result ? ' result' : ''}"><span class="label">${esc(label)}</span>${body}</div>`;

/** A step of a check: what it is (and where it comes from), how it is worked out, and its value. */
export type Step = { label: string; source?: string | null; formula?: string | null; value: string };

/** A check's steps as a table under a small heading; nothing for none. */
export function steps(title: string, rows: readonly Step[]): string {
  if (!rows.length) return '';
  return `<h4>${esc(title)}</h4>${table([{ text: 'Step', width: '30%' }, 'Calculation', { text: 'Value', kind: 'num', width: '18%' }],
    rows.map((step): Cell[] => [html(`${esc(step.label)}${why(step.source)}`), { content: step.formula ?? '', kind: 'formula' }, { content: step.value, kind: 'num' }]), { cls: 'steps' })}`;
}

/** One check worked out: a card with its title (a number before it, tags after it) and its status, then its body. */
export function check({ number, title, tags = [], status = '', body }: { number?: string | null; title: string | Html; tags?: readonly string[]; status?: string; body: string }): string {
  return `<article class="check"><header><h3>${number ? `<span class="num">${esc(number)}</span> ` : ''}${out(title)}${tags.map(tag).join('')}</h3>${status}</header><div class="body">${body}</div></article>`;
}

/** Items as a list (`notes`, or a callout's tone); nothing for none. */
export const list = (items: readonly (string | Html)[], cls = 'notes'): string =>
  (items.length ? `<ul${cls ? ` class="${cls}"` : ''}>${items.map((item) => `<li>${out(item)}</li>`).join('')}</ul>` : '');

/** A callout: a note, a pass, a warning or a failure, holding text or parts. */
export const callout = (tone: 'note' | 'pass' | 'warn' | 'fail', content: string | Html): string =>
  `<div class="callout ${tone}">${typeof content === 'string' ? `<p>${esc(content)}</p>` : content.html}</div>`;

/** A titled section; `part` names it for a reader (and a test). Nothing when it has no body. */
export const section = (part: string, title: string, body: string): string =>
  (body.trim() ? `<section data-part="${esc(part)}"><h2>${esc(title)}</h2>${body}</section>` : '');

/** A heading inside a section. */
export const subheading = (title: string): string => `<h3>${esc(title)}</h3>`;

/** A drawing (SVG markup the caller made) in a figure, with its caption. */
export const figure = (svg: string, caption?: string | null, cls = ''): string =>
  (svg ? `<figure class="figure${cls ? ` ${cls}` : ''}">${svg}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>` : '');

/** A picture a host captured (a 3D view): a PNG or JPEG data URL, nothing else, so nothing is fetched. */
export const PICTURE = /^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/]+=*$/;

/** A picture in a figure with its caption; nothing for none or for anything that is not a PNG or JPEG data URL. */
export function picture(src: string | null | undefined, caption: string, cls = ''): string {
  if (typeof src !== 'string' || !PICTURE.test(src)) return '';
  return `<figure class="figure${cls ? ` ${cls}` : ''}"><img src="${src}" alt="${esc(caption)}"><figcaption>${esc(caption)}</figcaption></figure>`;
}

/* ---- The document ---- */

/** A CSS string: quoted, on one line, its quotes and backslashes escaped and its < and > written as CSS escapes,
 *  so a stored name can end neither the string nor the <style> it is printed in. */
export function cssString(text: string): string {
  // One line first: a hex escape takes the space after it as its end, so that space must be its own.
  const line = String(text).replace(/\s+/g, ' ').trim();
  return `"${line.replace(/[\\"]/g, '\\$&').replace(/</g, '\\3C ').replace(/>/g, '\\3E ')}"`;
}

/** The page frame's words (report.css): over every page the title and the date, under it a status line and the closing words. */
export type ReportFrame = { title: string; date: string; status?: string; foot?: string };

/** The frame's words as the custom properties report.css reads, for a document's `:root`. */
export function reportFrameCss(frame: ReportFrame): string {
  const words = [`--report-title: ${cssString(frame.title)};`, `--report-date: ${cssString(frame.date)};`,
    ...(frame.status ? [`--report-status: ${cssString(frame.status)};`] : []), ...(frame.foot ? [`--report-foot: ${cssString(frame.foot)};`] : [])];
  return `:root { ${words.join(' ')} }`;
}

/** What a family's report gives the document: its words (the engine's), its sections and what it says around them. */
export type ReportParts = {
  /** The title over the report, the line under it and what it covers (a sentence, or the items it does not cover). */
  words: { title: string; scope?: string | null; coverage?: string | readonly string[] | null };
  /** The family's sections, as HTML made of these parts. */
  sections: string;
  /** HTML before the project: a provisional check's notice, the reinforcement a design relies on. */
  lead?: string;
  /** The footer's middle on every page when the check must say something there (a provisional mark), over the host's. */
  status?: string;
  /** Lines of the basis after the host's (the snapshot of the inputs). */
  basis?: readonly string[];
  /** CSS the family adds to report.css (its drawings), scoped to `.report`. */
  styles?: string;
};

/** What the host brings: its identity on the document and the stylesheets it prints with. Text throughout; escaped here. */
export type ReportHost = {
  /** The project's facts as the host has them (designer, project, design, version; an enquiry and its calculation). */
  project: readonly Fact[];
  /** The project section's heading: "Project" by default. */
  projectTitle?: string;
  /** What checked the facts, a line each. */
  basis?: readonly string[];
  /** A digest the basis names, in the mono face. */
  digest?: string;
  /** The host's disclaimer, the document's last words. */
  disclaimer: string;
  /** The design system's report stylesheets (tokens.css, fonts.css, report.css, dist/report-logo.css) and KaTeX's, as CSS text. */
  stylesheet: string;
  /** The page frame's words. */
  frame: ReportFrame;
  /** A script after the content, such as `REPORT_FIT_SCRIPT`, which marks the body ready itself; without one the body is ready as it loads. */
  script?: string;
};

/** The selector a printer waits for before it prints. */
export const REPORT_READY = 'body[data-print-ready]';

/**
 * A script that fits each formula wider than its line to it once KaTeX's fonts are in (a formula cannot scroll on
 * paper), then marks the body ready. The page is laid out at the printed width (report.css on screen), so it fits as
 * it prints. A host that runs no script on a document leaves it out: report.css then breaks a formula wider than its
 * line after a relation or an operator (a body marked ready, as `reportDocument` marks one with no script).
 */
export const REPORT_FIT_SCRIPT = `<script>
(function () {
  function fit() {
    document.querySelectorAll('.report .formula').forEach(function (box) {
      var formula = box.querySelector('.katex-display') || box.firstElementChild;
      var room = box.clientWidth;
      if (!formula || room <= 0) return;
      var size = 100;
      for (var pass = 0; pass < 4 && formula.scrollWidth > room; pass += 1) {
        size = Math.floor((size * room) / formula.scrollWidth);
        formula.style.fontSize = size + '%';
      }
    });
    document.body.setAttribute('data-print-ready', '');
  }
  var fonts = document.fonts;
  var loaded = fonts && fonts.load
    ? Promise.all(['1em KaTeX_Main', 'italic 1em KaTeX_Math', '1em KaTeX_Size1', '1em KaTeX_Size2'].map(function (font) { return fonts.load(font).catch(function () {}); }))
      .then(function () { return fonts.ready; })
    : Promise.resolve();
  loaded.then(fit, fit);
})();
</script>`;

/** What the report covers, in its engine's words: a sentence, or the items it does not cover. */
function coverageBlock(words: ReportParts['words']['coverage']): string {
  if (!words || !words.length) return '';
  return section('coverage', 'Coverage', typeof words === 'string' ? `<p class="callout note">${esc(words)}</p>` : callout('note', html(list(words, ''))));
}

/** The report's body, everything under `<body class="report">`: the title and scope, the lead, the project, the
 *  family's sections, the coverage, the basis and the disclaimer. */
export function reportBody(parts: ReportParts, host: Omit<ReportHost, 'stylesheet' | 'frame' | 'script'>): string {
  const { words } = parts;
  const basis = [...(host.basis ?? []), ...(parts.basis ?? [])].map((line) => `<p class="basis">${esc(line)}</p>`).join('')
    + (host.digest ? `<p class="digest">${esc(host.digest)}</p>` : '');
  return `<h1>${esc(words.title)}</h1>${words.scope ? `<p class="lede">${esc(words.scope)}</p>` : ''}${parts.lead ?? ''}\n`
    + `${section('project', host.projectTitle ?? 'Project', facts(host.project))}\n`
    + `${parts.sections}\n`
    + `${coverageBlock(words.coverage)}${basis ? section('basis', 'Basis', basis) : ''}\n`
    + `<section data-part="disclaimer"><h2>Disclaimer</h2><p class="disclaimer">${esc(host.disclaimer)}</p></section>`;
}

/** The whole document, ready for Chromium: the host's stylesheets, the frame's words, the family's styles, the body
 *  and the host's script. Print it with the stylesheet's page size and no header or footer template. */
export function reportDocument(parts: ReportParts, host: ReportHost): string {
  const frame = parts.status ? { ...host.frame, status: parts.status } : host.frame;
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(frame.title)}</title>
<style>
${host.stylesheet.replace(/<\/style/gi, '<\\/style')}
${reportFrameCss(frame)}
${(parts.styles ?? '').replace(/<\/style/gi, '<\\/style')}
</style>
</head>
<body class="report"${host.script ? '' : ' data-print-ready'}>
${reportBody(parts, host)}
${host.script ?? ''}
</body>
</html>
`;
}
