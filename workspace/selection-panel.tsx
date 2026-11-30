'use client';
// What is selected in the view, at the foot of a pane, shown only while something is: its name, its actions right under
// it (a document, one Hide menu, Zoom to), the choices the person can make about it there (a tool's "In · Out", "This
// one: …"), a few facts, and the rest of its facts behind More. The pane's list keeps the room above; the facts scroll
// within the panel when they are long, so the panel never pushes the pane's own foot (its Accept) away.
import { useId, useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { Facts } from './facts';
import { GroupChoices, type GroupChoice } from './group-strip';

/** One choice about what is selected: its words ("In the run"), its choices and the one it has now. `mixed`: what is
 *  selected is not all of one choice. */
export type SelectionChoice = {
  key: string; label: ReactNode; choices: readonly GroupChoice<string>[]; value?: string; mixed?: boolean;
  onChange: (value: string) => void;
};

function ChoiceLine({ c }: { c: SelectionChoice }) {
  const id = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <span id={id} className="min-w-0 text-[12px] text-foreground">{c.label}</span>
      <GroupChoices wide choices={c.choices} value={c.value} mixed={c.mixed} labelledBy={id} onChange={c.onChange} />
    </div>
  );
}

export function SelectionPanel({ title, actions, choices = [], facts, more = [], className }: {
  title: ReactNode;
  /** Buttons right under the name. */
  actions?: ReactNode;
  choices?: readonly SelectionChoice[];
  /** The few facts always shown. */
  facts: readonly (readonly [string, ReactNode])[];
  /** The rest, behind More. */
  more?: readonly (readonly [string, ReactNode])[];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label="Selected" className={cn('flex shrink-0 flex-col gap-2 border-t border-border px-3 py-2.5', className)}>
      <h2 className="m-0 text-[13px] font-semibold leading-snug text-foreground [overflow-wrap:anywhere]">{title}</h2>
      {actions ? <div className="flex flex-wrap items-center gap-1.5">{actions}</div> : null}
      {choices.length ? <div className="flex flex-col gap-1.5">{choices.map(c => <ChoiceLine key={c.key} c={c} />)}</div> : null}
      {facts.length || (open && more.length) ? (
        <div className="max-h-[clamp(5rem,24vh,13rem)] overflow-y-auto">
          <Facts rows={open ? [...facts, ...more] : facts} />
        </div>
      ) : null}
      {more.length ? (
        <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)}
          className="self-start text-[11.5px] font-medium text-muted-foreground hover:text-foreground">
          {open ? 'Less' : 'More'}
        </button>
      ) : null}
    </section>
  );
}
