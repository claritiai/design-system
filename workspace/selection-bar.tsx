'use client';
// What can be done with what is selected in a 3D view, in a row along the view's foot, so nothing has to be looked for
// and nothing near what was clicked is covered: its name and one line about it, its main actions (a document to open,
// filled), the choices about it as full buttons ("In · Out", "This one: …", "All 3: …", the one it has now filled), and
// at the row's end the view's own tools (Hide, Zoom to, the details in the pane) and a cross that clears the selection.
// The row is as wide as the view and wraps when the view is narrow; the host puts it at the view's foot, under the
// view's toolbar pill.
import { X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { buttonVariants } from './button';
import type { SelectionChoice } from './selection-panel';

function BarChoice({ c }: { c: SelectionChoice }) {
  const id = useId();
  return (
    <div className="flex min-w-0 max-w-full items-center gap-2">
      <span id={id} className="shrink-0 whitespace-nowrap text-[11.5px] text-muted-foreground">{c.label}</span>
      <div role="radiogroup" aria-labelledby={id} className="flex min-w-0 gap-1">
        {c.choices.map(x => {
          const on = c.value === x.value;
          return (
            <button key={x.value} type="button" role="radio" aria-checked={on} title={x.label} onClick={() => c.onChange(x.value)}
              className={cn(buttonVariants({ variant: on ? 'default' : 'outline', size: 'sm' }), 'min-w-14 max-w-48 px-2.5 text-[12.5px]')}>
              <span className="truncate">{x.label}{on && c.mixed ? '*' : ''}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ViewerSelectionBar({ title, sub, actions, choices = [], tools, onClose, className }: {
  title: ReactNode;
  /** One line under the name (cut short to the room there, whole on hover when it is text). */
  sub?: ReactNode;
  /** The main actions, as buttons (the one most wanted filled). */
  actions?: ReactNode;
  choices?: readonly SelectionChoice[];
  /** At the row's end: the view's own tools for it. */
  tools?: ReactNode;
  /** Given, a cross clears the selection. */
  onClose?: () => void;
  className?: string;
}) {
  return (
    <section aria-label="Selected"
      className={cn('flex w-full flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-card/95 px-3 py-2', className)}>
      <div className="min-w-0 max-w-96 flex-[1_1_12rem]">
        <h2 className="m-0 truncate text-[13px] font-semibold leading-snug text-foreground"
          title={typeof title === 'string' ? title : undefined}>{title}</h2>
        {sub ? (
          <p className="m-0 truncate text-[11.5px] leading-snug text-muted-foreground"
            title={typeof sub === 'string' ? sub : undefined}>{sub}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-1.5">{actions}</div> : null}
      {choices.map(c => <BarChoice key={c.key} c={c} />)}
      {tools || onClose ? (
        <div className="ml-auto flex items-center gap-1">
          {tools}
          {onClose ? (
            <button type="button" aria-label="Clear the selection" title="Clear (Esc)" onClick={onClose}
              className="grid size-7 shrink-0 place-items-center rounded-tight text-muted-foreground hover:bg-muted hover:text-foreground">
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
