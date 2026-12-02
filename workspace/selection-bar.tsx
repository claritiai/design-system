'use client';
// What can be done with what is selected in a 3D view, in one row along the view's foot, so nothing has to be looked for
// and nothing near what was clicked is covered: its name and one line about it, the choices about it as full buttons
// ("In · Out", "This one: …", "All 3: …", the one it has now filled), then its document as a filled icon (a calculation
// sheet: its words on hover), Hide, Zoom to, Details and a cross that clears the selection. The name gives way first: it
// is cut short to the room left. In a view under 42rem wide the tools are icons, their words on hover; the choices and
// tools go under the name only when even then the name would have no room (a phone). The host puts the row at the
// view's foot, under the view's toolbar pill.
import { EyeOff, FileText, Focus, PanelRight, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { buttonVariants } from './button';
import { MenuButton, type MenuItem } from './menu-button';
import type { SelectionChoice } from './selection-panel';

function BarChoice({ c }: { c: SelectionChoice }) {
  const id = useId();
  return (
    <div className="flex min-w-0 shrink-0 items-center gap-2">
      <span id={id} className="max-w-36 truncate text-[11.5px] text-muted-foreground">{c.label}</span>
      <div role="radiogroup" aria-labelledby={id} className="flex gap-1">
        {c.choices.map(x => {
          const on = c.value === x.value;
          return (
            <button key={x.value} type="button" role="radio" aria-checked={on} title={x.label} onClick={() => c.onChange(x.value)}
              className={cn(buttonVariants({ variant: on ? 'default' : 'outline', size: 'xs' }), 'min-w-11 max-w-40 px-2.5 text-[12.5px]')}>
              <span className="truncate">{x.label}{on && c.mixed ? '*' : ''}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A tool's words: shown while the row has room, else only on hover (the icon stays). */
const Words = ({ children }: { children: ReactNode }) => <span className="@max-2xl:sr-only">{children}</span>;
const TOOL = buttonVariants({ variant: 'ghost', size: 'xs' });

export function ViewerSelectionBar({ title, sub, choices = [], doc, hide, onZoom, onDetails, tools, onClose, className }: {
  title: ReactNode;
  /** One line under the name (cut short to the room there, whole on hover when it is text). */
  sub?: ReactNode;
  choices?: readonly SelectionChoice[];
  /** Its document (a calculation sheet), opened in a tab of its own: a filled icon, `label` on hover. */
  doc?: { href: string; label: string };
  /** What Hide offers (this, all like this, its layer). */
  hide?: readonly MenuItem[];
  onZoom?: () => void;
  /** Given, Details opens the pane with its facts (while the pane is hidden). */
  onDetails?: () => void;
  /** More of the view's tools, before the cross. */
  tools?: ReactNode;
  /** Given, a cross clears the selection. */
  onClose?: () => void;
  className?: string;
}) {
  return (
    <section aria-label="Selected"
      className={cn('@container flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border bg-card/95 px-3 py-2', className)}>
      <div className="min-w-24 flex-1 basis-0">
        <h2 className="m-0 truncate text-[13px] font-semibold leading-snug text-foreground"
          title={typeof title === 'string' ? title : undefined}>{title}</h2>
        {sub ? (
          <p className="m-0 truncate text-[11.5px] leading-snug text-muted-foreground"
            title={typeof sub === 'string' ? sub : undefined}>{sub}</p>
        ) : null}
      </div>
      <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-1.5">
        {choices.map(c => <BarChoice key={c.key} c={c} />)}
        <div className="flex items-center gap-0.5">
          {doc ? (
            <a href={doc.href} target="_blank" rel="noopener" title={doc.label} aria-label={doc.label}
              className={cn(buttonVariants({ size: 'icon-sm' }), 'mr-1 size-7')}>
              <FileText aria-hidden className="size-4" />
            </a>
          ) : null}
          {hide?.length ? (
            <MenuButton label={<><EyeOff aria-hidden className="size-3.5" /><Words>Hide</Words></>} items={hide}
              variant="ghost" align="end" />
          ) : null}
          {onZoom ? (
            <button type="button" title="Zoom to" onClick={onZoom} className={TOOL}>
              <Focus aria-hidden className="size-3.5" /><Words>Zoom to</Words>
            </button>
          ) : null}
          {onDetails ? (
            <button type="button" title="Details" onClick={onDetails} className={TOOL}>
              <PanelRight aria-hidden className="size-3.5" /><Words>Details</Words>
            </button>
          ) : null}
          {tools}
          {onClose ? (
            <button type="button" aria-label="Clear the selection" title="Clear (Esc)" onClick={onClose}
              className="grid size-7 shrink-0 place-items-center rounded-tight text-muted-foreground hover:bg-muted hover:text-foreground">
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
