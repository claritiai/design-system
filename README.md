# Clariti design system

The colour palette, the shared base styles, the app shell and the brand assets that every Clariti
product shares. This repository holds the foundation: the palette, a Tailwind theme for the apps,
the sidebar, top bar and chat frame the apps share, the frame of a design workspace and the parts of
its panes, a plain CSS base for the plugins, and the assets. Product components stay in the product
that renders them.

| Path | What it is |
| --- | --- |
| [`tokens.css`](tokens.css) | The palette: every `--c-*` role, light and dark. Plain CSS that any page can read. |
| [`theme.css`](theme.css) | For Tailwind 4 products: the palette under the names Clariti's components are written against (`bg-card`, `text-status-warn`, `text-ai-accent`, `rounded-control`, ...). No colour of its own. |
| [`viewer.css`](viewer.css) | For 3D views: the canvas and its chrome, engineering status in the scene, a check's status (`--check-*`), the white card model, physical materials, evidence in the scene, evidence basis and light. Read after `tokens.css`. |
| [`controls.css`](controls.css) | The form controls every product shares: the range slider (thin track, mid-grey fill, hollow thumb) and the check box, both in ink-3. Plain CSS on the palette roles, in the base layer. |
| [`plugin.css`](plugin.css) | For plain HTML pages and plugins, such as the Revit panel: the shared fonts, radii, page, text fields and focus. Each plugin keeps its own buttons and components and names these variables (`--plugin-sans`, `--plugin-mono`, `--plugin-radius-sm`, ...). No colour of its own. |
| [`slides.css`](slides.css), [`templates/deck.html`](templates/deck.html) | For presentations: a 16:9 deck written as one HTML page, read on screen and printed to PDF one slide per page. The template shows every layout; [`docs/slides.md`](docs/slides.md) says when to use which. No colour of its own. |
| [`report.css`](report.css), [`templates/report.html`](templates/report.html) | For every document Clariti prints: a report, a data sheet or a summary on A4 portrait, a building's calculation sheets on A3 landscape. The page frame (the lockup, the title and the date over every page; the page count, a status line and `clariti.site` under it) is CSS, from words the document sets on `:root`; facts, the verdict, badges, tables, a check worked out with its rule and formulas, figures, notes and the closing blocks. [`docs/reports.md`](docs/reports.md) says how to print one and which part to use. No colour of its own. |
| [`fonts.css`](fonts.css), [`fonts/`](fonts) | IBM Plex Mono, the mono face, in 400, 500 and 600, for each product to serve itself (no font service). Helvetica Neue, the face for words, is the system's. SIL Open Font License 1.1. |
| [`shell/`](shell) | For the Clariti apps (Next.js, React, Tailwind 4): the sidebar (lockup, collapse, the app's switch and links, recent chats, the person), the top bar for an app framed from the top instead (the mark and the app's name, the app's switch, its actions and the person on one line, and its pages as tabs underneath that scroll sideways at phone width, a tab with a dot while something is under way on it) the chat frame (header and thread), Clariti's chat turns and reply bar (from AI Elements: the person's bubble, the reply bar's files, text, tools menu and send or stop, laid out by the app) and the chat panel (docked beside the page on a wide window, collapsed below it to the app's button or an edge chip, and over the page when opened there, where it takes the focus for the reply bar; filling the row while there is no page beside it yet, and without its own header row when the chat brings one; docked at a share of the row, half say, with a handle the person drags and the share they chose kept; the edge chip at the top of the edge or halfway down it) and the chat parts, taken from Clariti's chat (an answer's markdown, one chain per turn of the agent's thinking and tools, follow-up and starter chips, the wait before the first word, the thread that follows a streaming answer, a stop button, files picked, pasted or dropped on the reply bar, a compact layout for a chat docked beside a design, and `chatParts`, which lays a message out from the AI SDK's parts and asks the app to name its tools and draw its own cards, for a tool or a data part, with something after a tool's step if it likes, and can open every link in a new tab). Layout only: each app passes its links or tabs, chats, labels and account menu. Needs `next`, `react` and `lucide-react`, and for the chat `streamdown`, `use-stick-to-bottom`, `@radix-ui/react-dropdown-menu` and `tailwind-merge`; the app serves `brand/` at `/brand/`. |
| [`workspace/`](workspace) | For a design workspace in a Clariti app (Next.js, React, Tailwind 4): the frame (`WorkspaceFrame`: the 3D view in the middle and a right pane with a Parameters tab and a Results tab, a handle that hides the pane, a chip on the viewer's edge that brings it back with a count, the stats under the viewer while the pane is open and a pill over it while it is hidden; the app's header, a panel docked left of the viewer and the app's dialogs go in as slots, so the frame works with none of them; `useWorkspacePane` keeps the pane open or hidden in the browser's storage), the chrome over a drawing in the viewer (the view switch, the notice line, the zone legend and the zone palette), the SVG parts of that drawing (`drawing-parts`: text on a halo, the default mark, the selected item's name pill, dimension chains across and down, the hatch of a zone where nothing may sit, the text sizes of a drawing 1000 units wide and the pointer position in its units), the Results tab's chip, the parts a calculation's Results are built from (`results-parts`: the selected size's card with its marks, verdict, utilisation, item chips and messages, the tabs under it, the other options by family, the requirement groups to tick and the conditions), the element in 3D (`Element3d`: the cast-in-element page below in a frame, sent the family's scene), the Results tab of checks grouped by action with the governing one flagged (`ResultsTabPanel`), the summary and Run control docked over the viewer while the pane is hidden (`docked-results`; `StatusSummary` for a check without a ratio: the verdict in its tone and words, then label and value pairs), one option of a selection on one line with its status and no ratio (`StatusRow`: its name or size, a figure, its status in one of the tones of `status-tone`, a radio dot when it can be picked, filled when picked, and the family's lines under it), a check's gauge, strip of cells, expandable row and demand-against-capacity bar (`RadialGauge`, `Heatstrip`, `ExpandableCheckRow`, `DemandCapacityBar`, and the shapes they read in `check-types`), the viewer's toolbar pill (reset, standard views, the model's downloads), a see-through card beside what is selected in a 3D view, following it as the view turns, with what can be done with it (`ViewerSelectionCard`, placed by `placeCard`), one unit of a design looked at closely beside its 3D view (`DetailView`: one run or one panel; a slim column that folds, with the way back, the 3D view made small and what to look at next; the unit's name and sheets, the product's drawing with its parts picked by a click and outlined wherever they are drawn, enlarged by a trackpad pinch, ctrl and the wheel or its buttons and moved by a drag, a switch where two or more products draw the unit, what its marks mean, and the part picked with why and its values; the drawing's markup made quiet by `quietSvg`), a model's designs as a list to pick one from with its parts as chips (`DesignRow`, `PartChip`), by product when it holds several, a card per product shown or hidden on its own, folding, with what needs a look in its line (`ProductDesigns`, `ProductFlag`), and what needs a look about a design before it is used (`DesignNote`), a name renamed where it stands with a pencil (`NameEdit`), a group of records as one card (`RecordGroup`) with its records as lines that may lead with an icon or fold open what they hold (`RecordLine`), the one bar over a page: the way home (the mark and the app's name, given one), the path to what is open and the actions (`PathBar`), a button that opens a panel under it (`DropPanel`: a part of the path, Share, Layers) and the lines in that panel, each with how it stands (`MenuRow`, `MenuHeading`, `MenuRule`), the design shown as a card that opens onto the others to pick one (`OptionPicker`), its headline numbers (`StatTiles`), what it is in a few words (`Facts` `framed`: one frame, a line per label and value), its units nearest their limit, the highest first, in the colours the 3D view draws them in (`UtilizationList`), its inputs as a list, each with where its value came from (a default in the amber of one to review, what was said to the AI in its accent), what it was before it changed and its field (`InputRow`, `InputSource`, `InputText`, `InputGroup`), what the colours in a 3D view mean, bottom left over it (`ViewerLegend`), records in groups as one table that stacks when it is narrow (`RecordTable`) with how each thing stands (`StatePill`), and the parts the panes are built from: a parameter row with its default, to-review or required mark (and the header's count of them), inputs side by side in labelled cells (`CellGrid`), select, a choice with a way back to the default (`ChoiceField`), segmented control, number field (zero allowed where it is a value), a number that may be left unbounded (`InfinityInput`), one applied load in a list (`LoadCard`), measure (tick, slider and value), collapsible section and a section that never folds (`PaneSection`), input, slider, badge, tooltip and utilisation bar, and the hook that closes a menu on a click outside. Layout only: the app passes every value, label and result, and keeps its own rules. Import from `@clariti/design-system/workspace`, or one part by its file (`@clariti/design-system/workspace/select`). Needs `react`, `lucide-react`, `tailwind-merge` and `@radix-ui/react-select`; the tooltip and the strip of cells need `@radix-ui/react-tooltip`, the gauge and the expandable row need `motion`. |
| [`documents/`](documents) | For an app that shows its PDFs (React, Tailwind 4): a PDF opened at a page and scrolled from there (`PdfView`, `pdf-view.tsx`), and the links from the values of a view to the pages they were taken from (`ValueSources`, `value-sources.tsx`: a click opens the PDF over the view, with a way back). A view places the links with `useValueSource` (`value-source.ts`), which is undefined in an app that wraps it in no `ValueSources`, so the same view shows none there. The app passes the documents the person may open and decides who that is. Import each part by its file: only `pdf-view.tsx` and `value-sources.tsx` need `pdfjs-dist`, whose worker, fonts and decoders the app serves at `/pdf-viewer/` (`copyPdfViewer`, `copy-pdf-viewer.mjs`, before its build). Needs `react` and `lucide-react`. |
| [`viewer-theme/`](viewer-theme) | For a 3D page built on three.js: the white card model every Clariti view draws (`studio.js`: the card, ink outlines, steel, light, shadow and the long lens), the palette read as roles at runtime and the theme message (`theme.js`), the page and its pinned labels (`model.css`), the plain-HTML names for the radii and faces (`tokens.css`), the parts an element page is made of (`scene-parts.js`: pinned labels kept apart, dimension lines, the camera fitted to what must show and the close-up lens) and the shared element page (`cast-in-element.html`, with its script and mesh loader: an element with products cast into one face, flat or upright, each product's exact mesh from a catalogue the host serves, its zones, plate, loads and dimensions, and what is fixed to it: an arm, or a prop named beside it and standing on a foot on the floor; the products and the edges can be dragged). Its import map takes three.js from the host: `three` at `/junction-viewer/vendor/three.module.js` and `three/addons/` at `/junction-viewer/vendor/jsm/`, where Clariti and the partners site serve them for their 3D pages; a host without them serves three's `build/` and `examples/jsm/` there. The folder has no subfolders, so a host can copy it file by file. A product serves the folder at `/viewer-theme/` beside this package's `/brand/` files, which it reads; the page maps `three` and `three/addons/` in its import map. [`docs/3d.md`](docs/3d.md) says how it looks. |
| [`brand/`](brand) | The Clariti lockups (ink, paper), the mark (ink, paper) and the favicon. |
| [`dist/tokens.json`](dist/tokens.json) | The palette as JSON, for code that cannot read CSS (PDF generators, Python). Generated. |
| [`report/parts.ts`](report/parts.ts) | The parts a printed report is laid out with, as HTML strings on `report.css`'s classes (facts, tables, the verdict, badges, a check worked out, a rule, formulas set by KaTeX, a picture, a section), and `reportDocument`, the frame every report has around a family's parts with the host's words. Pure; imports KaTeX only (an optional peer). [`docs/reports.md`](docs/reports.md) says how a family and a host use it. |
| [`dist/report.json`](dist/report.json), [`dist/report-logo.css`](dist/report-logo.css) | A report's pages, type, colours and status badges as JSON, for a sheet drawn without CSS; the lockup sized for a report's header. Generated from `report.css`. |
| [`docs/roles.md`](docs/roles.md) | Which role means what, and the rules for using them. |
| [`docs/3d.md`](docs/3d.md) | How a Clariti 3D view looks and behaves: colours, states, chrome, interaction and stills. |
| [`docs/reports.md`](docs/reports.md) | How a printed report looks, how to print one, and its parts. |

## How products read it

Nothing from here is committed into a product. Each product reads it at install or build time and
records which commit it took.

| Product | Reads it | A change ships |
| --- | --- | --- |
| Clariti application, its 3D viewers and its Outlook add-in, and the partners site | An npm dependency installed from this repository (`"@clariti/design-system": "github:claritiai/design-system"`). Stylesheets import it from `node_modules`; the build copies the served files (`tokens.css`, `viewer.css`, `plugin.css`, `fonts.css`, `fonts/`, `brand/`) into `public/brand/` and `viewer-theme/` into `public/viewer-theme/`, neither committed, and the app loads `fonts/` with its font loader. The lockfile records the commit, `npm update @clariti/design-system` takes `main`, and the build warns while it is behind. | with the next deploy after the update is merged |
| Revit panel (`claritiai/revit-plugin`) | `tokens.css`, `plugin.css`, `controls.css`, `fonts.css` and `fonts/`, fetched from `main` when a release is built (`tools/make_release.py`), and by `tools/sync_clariti_tokens.py` for development and tests. Not committed. | with the next plugin release |

Every change to a file the package ships raises `version` in `package.json`. A webpack build cache (Next.js's,
which Vercel keeps between builds) knows an installed package by its name and version only, so a product built
against the same version goes on using the files it saw last. `tests/test_version.py` fails when a shipped file
differs from `main` and the version does not.

## Add a product

Pick the row that matches how the product renders.

| The product is | It reads |
| --- | --- |
| A page inside the Clariti application | Nothing extra: it uses Clariti's components and utilities, which already read this repository. |
| A separate Tailwind 4 app | Install it like Clariti does, then `@import` `tokens.css`, `theme.css` and `controls.css` from the package after `tailwindcss`, and load `fonts/` with the framework's font loader as `--font-plex-mono` (or serve `fonts.css`). Its components then use the same utility names as Clariti's. For Clariti's sidebar or top bar and its chat frame, add `transpilePackages: ['@clariti/design-system']` to `next.config` and import them from `@clariti/design-system/shell`, and the design workspace from `@clariti/design-system/workspace`; `theme.css` already points Tailwind at their classes. |
| A plain HTML plugin or page, no React or Tailwind | Fetch `tokens.css`, `plugin.css` and `fonts.css` with its `fonts/` folder (and `controls.css` once it has a slider or check box) when the plugin is built and bundle them, then the plugin's own stylesheet. That stylesheet keeps the plugin's own components and names the `--c-*` roles and `--plugin-*` variables. Take the logos from `brand/` the same way. The Revit panel's `index.html` shows the order. |
| A 3D view | `tokens.css`, then `viewer.css`, and [`docs/3d.md`](docs/3d.md) for how the view behaves. A three.js page serves `viewer-theme/` at `/viewer-theme/` and draws with its `studio.js`, which loads both. |
| A presentation | Copy [`templates/deck.html`](templates/deck.html), keep the slides it needs, and print it to PDF. [`docs/slides.md`](docs/slides.md) covers the layouts and the rules. |
| A printed report or sheet | `tokens.css`, `fonts.css`, `report.css` and `dist/report-logo.css` for an HTML document printed by Chromium; `dist/report.json` for a sheet drawn as SVG. [`docs/reports.md`](docs/reports.md) says how. |
| A document or a script (PDF, email, Python) | `dist/tokens.json`, from the installed package or fetched at build. |

Whichever row applies, the product brings no palette of its own: a role it lacks is added here
first ([`docs/roles.md`](docs/roles.md)). The repository is public, so installing or fetching it needs no token.

## What belongs here

This repository is public, so it holds only the foundation:

- the colour palette (`tokens.css`) and its JSON export;
- the theme names for Tailwind apps (`theme.css`);
- the base styles for plain HTML pages and plugins (`plugin.css`);
- the presentation styles and the deck template (`slides.css`, `templates/`);
- the shared 3D look (`viewer-theme/`): the white card model and its runtime theme, layout and roles only;
- the app shell (`shell/`): the sidebar, the top bar, the chat frame, the chat panel and the chat parts, layout only;
- the design workspace (`workspace/`): the frame around a design's 3D view and the parts of its panes, layout only;
- the document parts (`documents/`): a PDF opened at a page and the links to it, layout only, no document;
- the Clariti logos (`brand/`);
- the roles doc, and the tooling that builds and tests all of the above.

It never holds:

- product components, or anything with product logic or data: the shell takes everything it shows
  from the app;
- wording about customers, manufacturers or product data;
- internal plans, or anything about what is coming next: the files describe what exists;
- credentials, keys or environment values.

`tests/test_public.py` enforces what a test can check. It fails when the README, the docs, the
stylesheets, the shell, the tooling or the workflow use a word from a short deny-list (wording about what is
coming next, and the manufacturer names that Clariti's product data is organised by, kept there as
hashes), or contain something shaped like a key or a token. `tests/test_shell.py` fails when the shell imports
anything but React, Next.js's link and image, react-dom and the icon set. `tests/test_workspace.py` fails when
the workspace imports anything but React, the icon set, Radix's select and tooltip, Motion and the shell's class joiner, or names a
product family.

## Change a colour

1. Edit `tokens.css`, in both themes.
2. `python3 tools/build.py` to regenerate `dist/tokens.json`.
3. Raise `version` in `package.json`.
4. `python3 -m unittest discover -s tests`. The tests check that both themes declare every role,
   that every value is a colour, that `theme.css` and `plugin.css` name only declared roles and
   write no colour, that the JSON export is current, and that the version was raised.
5. Open a pull request to `main`.

## Use

This repository is public so that builds and plugins can read it without a token. The Clariti
name, marks and palette are not licensed for use outside Clariti products.
