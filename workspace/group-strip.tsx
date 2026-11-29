'use client';
// Coloured groups of a 3D view, under the top bar: one chip per group the view paints in its own colour (`--group-1` to
// `--group-8`, viewer.css), each with its count and the choice the person makes for the whole group. The full wording of
// a group is the chip's title and the host's chat; the chip holds a short name. A click on a chip's name shows the group
// in the view; picking an element in the view makes an exception to its group, which the host records.
import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../shell/cn';

/** The colour of the nth group (from 0): `var(--group-1)` to `var(--group-8)`, then round again. */
export function groupColour(n: number): string {
  return `var(--group-${(((n % 8) + 8) % 8) + 1})`;
}

/** The strip under the top bar, across the frame (WorkspaceFrame's `banner`): a lead, the chips, and an action at the end. */
export function GroupStrip({ lead, children, action }: { lead?: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <div role="group" aria-label={typeof lead === 'string' ? lead : 'Groups'}
      className="flex flex-wrap items-center gap-1.5 border-b border-border bg-card px-3 py-1.5">
      {lead ? <span className="mr-1 text-[11.5px] font-medium text-foreground">{lead}</span> : null}
      {children}
      {action ? <span className="ml-auto flex items-center gap-1.5">{action}</span> : null}
    </div>
  );
}

export interface GroupChoice<T extends string> {
  value: T;
  label: string;
}

/**
 * One group: its swatch, a short name, how many elements it holds (and how many are still open, `open`), and the
 * choice for all of them. `value` is the choice made for the group (none yet: undefined); `mixed` says some of its
 * elements were decided one by one the other way. `active`: the group shown in the view now. The choices are a radio
 * group named by the chip's label: arrow keys move between them, Space or Enter picks one (an arrow alone answers nothing).
 */
/**
 * The choices for a whole group, as a radio group named by `labelledBy`: arrow keys move between them, Space or Enter
 * picks one (an arrow alone answers nothing). `value`: the choice made (none yet: undefined); `mixed` marks it with a
 * star, some of the group's elements decided one by one the other way. GroupChip and CheckRow hold one.
 */
export function GroupChoices<T extends string>({ choices, value, mixed, labelledBy, onChange, wide }: {
  choices: readonly GroupChoice<T>[]; value?: T; mixed?: boolean; labelledBy: string; onChange?: (value: T) => void;
  /** Room for longer words: each choice up to the row's width instead of a chip's. */
  wide?: boolean;
}) {
  const current = choices.findIndex(c => c.value === value);
  const move = (e: KeyboardEvent<HTMLSpanElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const radios = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    const at = radios.indexOf(document.activeElement as HTMLButtonElement);
    radios[(at + step + radios.length) % radios.length]?.focus();
  };
  return (
    <span role="radiogroup" aria-labelledby={labelledBy} onKeyDown={move}
      className={cn('inline-flex max-w-full shrink-0 items-stretch rounded-tight border border-border/50 bg-muted p-px', wide && 'flex-wrap')}>
      {choices.map((c, i) => {
        const on = value === c.value;
        return (
          <button key={c.value} type="button" role="radio" aria-checked={on} title={c.label} onClick={() => onChange?.(c.value)}
            tabIndex={i === (current >= 0 ? current : 0) ? 0 : -1}
            className={cn('truncate rounded-[3px] px-1.5 py-px text-[11px] font-medium', wide ? 'max-w-full' : 'max-w-28',
              on ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
            {c.label}{on && mixed ? '*' : ''}
          </button>
        );
      })}
    </span>
  );
}

export function GroupChip<T extends string>({ colour, label, title, count, open, choices, value, mixed, active, onShow, onChange }: {
  colour: string; label: ReactNode; title?: string; count: number | string; open?: number;
  choices?: readonly GroupChoice<T>[]; value?: T; mixed?: boolean; active?: boolean;
  onShow?: () => void; onChange?: (value: T) => void;
}) {
  const labelId = useId();
  return (
    <span title={title}
      className={cn('inline-flex max-w-full items-center gap-1.5 rounded-control border bg-card py-0.5 pl-1.5 pr-0.5 text-[11.5px]',
        active ? 'border-foreground/60' : 'border-border')}>
      <button type="button" onClick={onShow} aria-pressed={active}
        className="inline-flex min-w-0 items-center gap-1.5 rounded-tight py-0.5 pr-1 text-foreground hover:bg-muted">
        <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-xs" style={{ background: colour }} />
        <span id={labelId} className="min-w-0 max-w-56 truncate">{label}</span>
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
          {open != null && open !== count ? `${open}/${count}` : count}
        </span>
      </button>
      {choices?.length ? <GroupChoices choices={choices} value={value} mixed={mixed} labelledBy={labelId} onChange={onChange} /> : null}
    </span>
  );
}
