'use client';
// What a person checks before a tool acts, asked one question at a time (CheckStep), then every answer in a list to
// change (CheckSummary): the guided way through what CheckRow lists all at once. Each question shows where it stands
// ("Question 2 of 7", how many are answered), whether the run waits for it, the reason, and its choices as buttons, the
// one picked for the person marked "suggested" until they answer, so a picked answer never reads as one they gave.
// Controlled: which question is shown and what an answer does are the page's.
import { Badge } from './badge';
import { Button } from './button';
import { Progress } from './progress';

export type CheckStepChoice = { value: string; label: string };

/** Where the person is: this question's place and how many are answered, over the bar that shows it. */
function Standing({ at, of, answered }: { at: number | null; of: number; answered: number }) {
  return (
    <>
      <div className="flex items-baseline justify-between text-[11.5px] text-muted-foreground">
        <span>{at != null ? `Question ${at} of ${of}` : of === 1 ? 'The question' : `All ${of} questions`}</span>
        <span className="font-mono tabular-nums">{answered}/{of} answered</span>
      </div>
      <Progress value={of ? (answered / of) * 100 : 100} label="Questions answered" />
    </>
  );
}

/**
 * One question: its label and amount ("46 walls"), "Needed before the run" when the run waits for it (`needed`), the
 * reason, and its choices as full-width buttons. `value`: the person's answer, if they gave one; `suggested`: the
 * choice picked for them, marked while they have not answered. Back, Skip and Show (in the view) when given.
 */
export function CheckStep({ at, of, answered, label, amount, why, choices, value, suggested, needed, onChoose, onBack, onSkip,
  skipLabel = 'Skip for now', onShow }: {
  at: number; of: number; answered: number;
  label: string; amount?: string; why?: string; choices: readonly CheckStepChoice[];
  value?: string; suggested?: string; needed?: boolean;
  onChoose: (value: string) => void; onBack?: () => void; onSkip?: () => void; skipLabel?: string; onShow?: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Standing at={at} of={of} answered={answered} />
      <div className="flex flex-col gap-2 rounded-md border border-border p-2.5">
        <div className="flex items-start gap-2">
          <p className="m-0 min-w-0 flex-1 text-[13px] font-medium leading-snug">{label}</p>
          {needed ? <Badge variant="outline" className="shrink-0 text-[10.5px]">Needed before the run</Badge> : null}
        </div>
        {amount ? <p className="m-0 -mt-1 font-mono text-[11px] text-muted-foreground">{amount}</p> : null}
        {why ? <p className="m-0 text-[12px] leading-snug text-muted-foreground">{why}</p> : null}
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

/** Every answer, after the last question: each with "Change", which takes the person back to it. */
export function CheckSummary({ rows, answered, onChange }: { rows: readonly CheckSummaryRow[]; answered: number; onChange: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Standing at={null} of={rows.length} answered={answered} />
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
