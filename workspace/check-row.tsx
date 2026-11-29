'use client';
// What a person checks before a tool acts on a model, in a pane: what is still to check first, each with the answer
// picked so far and the reason for it, then what is settled and how. One row per group of elements the view paints in
// its own colour (groupColour); a click on its name shows them in the view. A row still to check shows a dot in the
// warn tone; once the person has answered it, a tick in the pass tone, so a picked answer nobody has looked at never
// reads as one they gave.
import { Check } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '../shell/cn';
import { GroupChoices, type GroupChoice } from './group-strip';

/** A titled run of rows in a pane section: what one of a tool's inputs holds ("Walls to hold", "Edges it fixes to"). */
export function CheckGroup({ title, count, children }: { title: ReactNode; count?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col">
      <h3 className="m-0 flex items-baseline gap-2 px-1.5 pb-0.5 pt-2 text-[11.5px] font-medium text-muted-foreground">
        <span className="min-w-0 truncate">{title}</span>
        {count != null ? <span className="font-mono tabular-nums">{count}</span> : null}
      </h3>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}

/**
 * One group of elements: its swatch, name and count, the reason (`why`), and either the choice for all of them
 * (`choices`, `value`, `mixed` as GroupChip has them) or, settled, how it was decided (`tag`). `done`: the person
 * answered it; without it, a row with choices is still to check. `active`: the group shown in the view now.
 */
export function CheckRow<T extends string>({ colour, label, count, why, choices, value, mixed, done, tag, active, onShow, onChange }: {
  colour: string; label: ReactNode; count?: number | string; why?: ReactNode;
  choices?: readonly GroupChoice<T>[]; value?: T; mixed?: boolean; done?: boolean; tag?: ReactNode; active?: boolean;
  onShow?: () => void; onChange?: (value: T) => void;
}) {
  const labelId = useId();
  const mark = done ? <Check aria-label="answered" className="size-3.5 text-status-pass" />
    : choices?.length ? <span role="img" aria-label="to check" title="to check" className="mt-1 block size-2 rounded-full bg-status-warn" />
    : tag ? <span className="whitespace-nowrap rounded-xs bg-muted px-1.5 py-px text-[11px] text-muted-foreground">{tag}</span> : null;
  return (
    <div data-active={active || undefined}
      className={cn('flex flex-col gap-1 rounded-tight px-1.5 py-1.5', active ? 'bg-accent ring-1 ring-inset ring-foreground/60' : 'hover:bg-muted/60')}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <button type="button" onClick={onShow} aria-pressed={active}
          className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-2 text-left text-[12.5px] text-foreground">
          <span aria-hidden className="size-2.5 shrink-0 translate-y-px rounded-xs" style={{ background: colour }} />
          <span id={labelId} className="min-w-0">
            {label}
            {count != null ? <span className="ml-1.5 font-mono text-[11.5px] tabular-nums text-muted-foreground">{count}</span> : null}
          </span>
          {why ? <span className="col-start-2 text-[11.5px] leading-snug text-muted-foreground">{why}</span> : null}
        </button>
        <span className="flex min-h-4 items-start pt-0.5">{mark}</span>
      </div>
      {choices?.length ? (
        <span className="pl-[18px]">
          <GroupChoices wide choices={choices} value={value} mixed={mixed} labelledBy={labelId} onChange={onChange} />
        </span>
      ) : null}
    </div>
  );
}
