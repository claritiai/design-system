'use client';
// What a person checks before a tool acts, asked one question at a time (CheckStep), then every answer in a list to
// change (CheckSummary): the guided way through what CheckRow lists all at once. Each question shows where it stands
// ("Question 2 of 7", how many are answered), whether the run waits for it, the reason, and its choices as buttons, the
// one picked for the person marked "suggested" until they answer, so a picked answer never reads as one they gave. A
// question about numbers only the person can give (a wind pressure, a temperature) takes them typed (CheckFields).
// Controlled: which question is shown and what an answer does are the page's.
import { useEffect, useState } from 'react';
import { cn } from '../shell/cn';
import { Badge } from './badge';
import { Button } from './button';
import { Input } from './input';
import { PANEL_FIELD } from './number-field';
import { Progress } from './progress';

export type CheckStepChoice = { value: string; label: string };
/** A number the person types: its id, its words, its unit, and the lowest (and highest) it may be. */
export type CheckField = { id: string; label: string; unit?: string; min?: number; max?: number };

/** Where the person is: this question's place and how many are answered, over the bar that shows it; "Back to question
 *  1" when given (`onFirst`). */
function Standing({ at, of, answered, onFirst }: { at: number | null; of: number; answered: number; onFirst?: () => void }) {
  return (
    <>
      <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted-foreground">
        <span className="flex items-center gap-1">
          {at != null ? `Question ${at} of ${of}` : of === 1 ? 'The question' : `All ${of} questions`}
          {onFirst ? <Button size="xs" variant="ghost" className="h-5 px-1.5 text-[11px]" onClick={onFirst}>Back to question 1</Button> : null}
        </span>
        <span className="font-mono tabular-nums">{answered}/{of} answered</span>
      </div>
      <Progress value={of ? (answered / of) * 100 : 100} label="Questions answered" />
    </>
  );
}

const parse = (text: string | undefined) => (text == null || text.trim() === '' ? undefined : Number(text.trim()));
const inRange = (f: CheckField, v: number | undefined) =>
  v !== undefined && Number.isFinite(v) && (f.min == null || v >= f.min) && (f.max == null || v <= f.max);
const shown = (values?: Readonly<Record<string, number>>) =>
  Object.fromEntries(Object.entries(values ?? {}).map(([k, v]) => [k, String(v)]));

/**
 * Numbers only the person can give, typed: one field each, its words and unit beside it, and one button that gives them
 * all at once, offered once each holds a number in its range (read as typed, so the button works straight from the
 * last field; Enter in a field gives them too). `values`: those given before, shown filled.
 */
export function CheckFields({ fields, values, onSave, saveLabel = 'Use these values' }: {
  fields: readonly CheckField[];
  values?: Readonly<Record<string, number>>;
  onSave: (values: Record<string, number>) => void;
  saveLabel?: string;
}) {
  const [draft, setDraft] = useState<Record<string, string>>(() => shown(values));
  const key = JSON.stringify(values ?? {});
  useEffect(() => setDraft(shown(values)), [key]);   // eslint-disable-line react-hooks/exhaustive-deps
  const now = Object.fromEntries(fields.map(f => [f.id, parse(draft[f.id])]));
  const ready = fields.every(f => inRange(f, now[f.id]));
  const same = !!values && fields.every(f => now[f.id] === values[f.id]);
  const save = () => { if (ready && !same) onSave(Object.fromEntries(fields.map(f => [f.id, now[f.id]!]))); };
  return (
    <div className="flex flex-col gap-1.5">
      {fields.map(f => {
        const v = now[f.id], off = v !== undefined && !inRange(f, v);
        return (
          <label key={f.id} className="flex items-center gap-2 text-[12px] leading-snug">
            <span className="min-w-0 flex-1">
              {f.label}
              {off ? <span className="block text-[11px] text-status-fail">
                {Number.isFinite(v) ? (f.max != null ? `From ${f.min ?? 'any'} to ${f.max}` : `At least ${f.min}`) + (f.unit ? ` ${f.unit}` : '') : 'A number'}
              </span> : null}
            </span>
            <Input aria-label={f.label} inputMode="decimal" value={draft[f.id] ?? ''}
              className={cn(PANEL_FIELD, 'w-[84px] shrink-0 px-1.5 text-right font-mono !text-[12px]')}
              onChange={e => { const t = e.target.value; setDraft(d => ({ ...d, [f.id]: t })); }}
              onKeyDown={e => { if (e.key === 'Enter') save(); }} />
            <span className="w-12 shrink-0 text-[11px] text-muted-foreground">{f.unit}</span>
          </label>
        );
      })}
      <Button size="sm" disabled={!ready || same} className="self-start" onClick={save}>{same ? 'Saved' : saveLabel}</Button>
    </div>
  );
}

/**
 * One question: its label and amount ("46 walls"), "Needed before the run" when the run waits for it (`needed`), the
 * reason, and its choices as full-width buttons. `value`: the person's answer, if they gave one; `suggested`: the
 * choice picked for them, marked while they have not answered. `fields`: numbers the person may type instead, given
 * with `onValues` (`values`: those typed before). Back, Skip, "Back to question 1" (`onFirst`) and Show (in the view)
 * when given.
 */
export function CheckStep({ at, of, answered, label, amount, why, choices, value, suggested, needed, fields, values, onChoose,
  onValues, onBack, onSkip, skipLabel = 'Skip for now', onFirst, onShow }: {
  at: number; of: number; answered: number;
  label: string; amount?: string; why?: string; choices: readonly CheckStepChoice[];
  value?: string; suggested?: string; needed?: boolean;
  fields?: readonly CheckField[]; values?: Readonly<Record<string, number>>;
  onChoose: (value: string) => void; onValues?: (values: Record<string, number>) => void;
  onBack?: () => void; onSkip?: () => void; skipLabel?: string; onFirst?: () => void; onShow?: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Standing at={at} of={of} answered={answered} onFirst={onFirst} />
      <div className="flex flex-col gap-2 rounded-md border border-border p-2.5">
        <div className="flex items-start gap-2">
          <p className="m-0 min-w-0 flex-1 text-[13px] font-medium leading-snug">{label}</p>
          {needed ? <Badge variant="outline" className="shrink-0 text-[10.5px]">Needed before the run</Badge> : null}
        </div>
        {amount ? <p className="m-0 -mt-1 font-mono text-[11px] text-muted-foreground">{amount}</p> : null}
        {why ? <p className="m-0 text-[12px] leading-snug text-muted-foreground">{why}</p> : null}
        {fields?.length && onValues ? <CheckFields fields={fields} values={values} onSave={onValues} /> : null}
        <div className="flex flex-col gap-1.5" role="radiogroup" aria-label={label}>
          {choices.map(c => {
            const chosen = value === c.value;
            return (
              <Button key={c.value} size="sm" variant={chosen ? 'default' : 'outline'} role="radio" aria-checked={chosen}
                className="h-auto min-h-8 w-full justify-between gap-2 whitespace-normal py-1.5 text-left text-[12.5px] font-normal"
                onClick={() => onChoose(c.value)}>
                <span>{c.label}</span>
                {value == null && suggested === c.value ? <span className="shrink-0 text-[11px] text-muted-foreground">suggested</span> : null}
              </Button>
            );
          })}
        </div>
        {onBack || onSkip || onShow ? (
          <div className="flex items-center gap-1">
            {onBack ? <Button size="xs" variant="ghost" onClick={onBack}>Back</Button> : null}
            {onSkip ? <Button size="xs" variant="ghost" onClick={onSkip}>{skipLabel}</Button> : null}
            {onShow ? <Button size="xs" variant="ghost" className="ml-auto" onClick={onShow}>Show in 3D</Button> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** One question in the list of answers: its label, the answer it holds (`suggested`: picked for the person, not given). */
export type CheckSummaryRow = { id: string; label: string; answer: string; suggested?: boolean; needed?: boolean };

/** Every answer, after the last question: each with "Change", which takes the person back to it; "Back to question 1"
 *  when given (`onFirst`). */
export function CheckSummary({ rows, answered, onChange, onFirst }: {
  rows: readonly CheckSummaryRow[]; answered: number; onChange: (id: string) => void; onFirst?: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Standing at={null} of={rows.length} answered={answered} onFirst={onFirst} />
      <div className="flex flex-col rounded-md border border-border">
        {rows.map(r => (
          <div key={r.id} className="flex items-center gap-2 border-b border-border px-2.5 py-1.5 last:border-b-0">
            <span className="min-w-0 flex-1 text-[12px] leading-snug">
              <span className="block">{r.label}</span>
              <span className="text-muted-foreground">{r.answer}{r.suggested ? ' (suggested)' : ''}</span>
            </span>
            {r.needed ? <Badge variant="outline" className="shrink-0 text-[10.5px]">Needed</Badge> : null}
            <Button size="xs" variant="ghost" onClick={() => onChange(r.id)}>Change</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
