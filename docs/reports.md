# Reports

How a document Clariti prints looks: a calculation report, a data sheet or a design's summary on A4 portrait, and a
building's calculation sheets on A3 landscape. Every product prints with the same look, wherever it makes the document.
[`report.css`](../report.css) is the look; [`templates/report.html`](../templates/report.html) shows every part below.

## Make a report (HTML, printed by Chromium)

1. Load, in this order: `tokens.css`, `fonts.css`, `report.css` and `dist/report-logo.css`. A document printed from a
   string (Puppeteer's `setContent`) inlines them, or links them where the host serves the package.
2. Set the frame's words on `:root`, each in quotes, where the page's margins can read them: `--report-title`,
   `--report-date`, and where needed `--report-status` (a draft's warning, in the footer's middle) and `--report-foot`
   (the footer's right-hand words; `clariti.site` by default).
3. Put the document in `<body class="report">`; a building's sheet in `<body class="report sheet">`.
4. Print with the stylesheet's page size and no header or footer template: in Puppeteer,
   `page.pdf({ preferCSSPageSize: true, printBackground: true })`. The logo, the title and the date over every page, and
   the page count, the status and the closing words under it, come from `report.css`.

The face for words is Helvetica Neue. A server without it (Chromium on Linux) falls back to Arimo, drawn to
Helvetica's metrics, when the host loads Arimo; otherwise to Arial. Numbers are IBM Plex Mono, from `fonts.css`.

## The rules

- **Two faces.** Helvetica Neue for words; IBM Plex Mono for numbers, references and digests (`.num`, `.mono`).
- **Labels are small capitals in ink-3**: section headings (`h2`), the label of a fact, a table's heading, a caption.
- **Status has three colours and a neutral.** Pass is `verified`, fail is `error`, a value assumed or to confirm is
  `warn`, and not applicable or not checked is the neutral badge. The accent is the brand and never marks a status.
- **Paper is light.** Reports have no dark mode and print their backgrounds.
- **A block follows a block with one gap.** Nothing small splits over a page: a fact grid, the verdict, a figure, a
  rule, a formula or a table row stays whole, and a heading stays with what follows it.

## Parts

| Part | Markup | Use it for |
| --- | --- | --- |
| Title | `h1`, then `p.lede` | The document's name and one line on what it checks. |
| Section | `h2` | Project, Product, Inputs, Summary, Checks in full, Notes, Basis, Disclaimer. |
| Facts | `dl.facts` of `div > dt + dd` (`.two`, `.four` for other widths) | Labelled values: the project, the product, the inputs. |
| Verdict | `div.verdict` (`.fail`, `.warn`) with `strong` and `span` | The answer, once, at the top of the summary; `.warn` for one that is provisional or not yet checked. |
| Badge | `span.badge` (`.pass`, `.fail`, `.warn`, none) | A check's result, a value assumed. |
| Tag | `span.tag` | A word beside a name, such as Governing. |
| Table | `table.table`, `tr.group`, `td.ref`, `td.num`, `td.status`, `.why` | Results by group, inputs, schedules. |
| Check | `article.check > header (h3, .num, .badge) + .body` | One check worked out. |
| Rule | `div.rule > span.label + .formula` | The rule a check applies. |
| Values | `dl.values` | The numbers a check takes, right-aligned. |
| Figure | `figure.figure > img or svg + figcaption`, `.figures` for two side by side | The 3D picture, a drawing, a diagram. |
| Notes, callout | `ol.notes`, `p.callout` (`.warn`, `.note`) | What the reader must know; one thing they must not miss. |
| Closing | `p.basis`, `p.digest`, `p.disclaimer` | The engine and data the document was made from, and the disclaimer. |

## A sheet drawn without CSS

A building's sheets drawn as SVG (one per run or per wall, A3 landscape) read the same look from
[`dist/report.json`](../dist/report.json): the page and its margins in millimetres, the type in px, pt and mm, the two
faces, the palette's grounds, lines and inks, the status badges (text, fill, line) and the lockup's file and height.
Draw the same frame: the lockup at the top left, the sheet's title at the top centre, the date at the top right, a
line under them; the page count at the bottom left, the status line at the bottom centre, `clariti.site` at the
bottom right.
