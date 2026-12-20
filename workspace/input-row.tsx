'use client';

/**
 * A design's inputs as a list, one line each: its label with where its value came from and how it stands, and its field
 * on the right (a select, a number field with its unit, or the value in words where the page cannot change it). A value
 * changed since the design ran says so under its label in the amber of a default to review, with what it was. Layout
 * only: the app passes every label, value, source and note, and keeps the rules of what may change.
 */
import { useId, type ReactNode } from 'react';
import { MessageSquare, Pencil } from 'lucide-react';
import { cn } from '../shell/cn';

export type InputSourceKind = 'chat' | 'page' | 'default' | 'rule';

const SOURCE_ICON = { chat: MessageSquare, page: Pencil } as const;

/**
 * Where a value came from, beside its label: said in chat (a speech mark), set on the page (a pencil), a default nobody
 * stated (a small open ring, its words in its hover where `children` is left out), or a standing rule (its words only).
 */
export function InputSource({ kind, title, children, className }: {
  kind: InputSourceKind;
  /** The hover, where it says more than the words shown (the full date, the rule's name). */
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  const Icon = kind === 'chat' || kind === 'page' ? SOURCE_ICON[kind] : null;
  return (
    <span data-input-source={kind} title={title}
      className={cn('inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] leading-[15px] text-muted-foreground', className)}>
      {Icon ? <Icon aria-hidden className="size-3 shrink-0" strokeWidth={1.7} /> : null}
      {kind === 'default' ? (
        <span aria-label={children ? undefined : title ?? 'default'} role={children ? undefined : 'img'}
          className="inline-block size-[7px] shrink-0 rounded-full border-[1.2px] border-muted-foreground" />
      ) : null}
      {children}
    </span>
  );
}

/** How a value stands besides its source: changed and not run yet (a filled amber dot), or a note on it (a ring). */
function Note({ filled, children }: { filled?: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1 text-[11.5px] leading-[15px] text-assumed">
      <span aria-hidden className={cn('inline-block size-1.5 shrink-0 rounded-full', filled ? 'bg-assumed' : 'border-[1.2px] border-assumed')} />
      {children}
    </span>
  );
}

export function InputRow({ label, source, changed, note, unit, children, className }: {
  label: string;
  /** Where the value came from (`InputSource`), or nothing where it follows the list's standing rules. */
  source?: ReactNode;
  /** The value differs from what the design ran with: the app's words, with what it was ("Changed, not run · was 600"). */
  changed?: string;
  /** Anything else about the value, in a few words (where it differs on some units). */
  note?: string;
  /** Shown after the field. */
  unit?: string;
  /** The field: a select, a number field, or `InputText` where the value cannot change here. */
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-input-row="" data-changed={changed ? '' : undefined}
      className={cn('flex min-h-9 items-center gap-2.5 border-b border-border py-[3px] last:border-b-0', className)}>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-px">
        <span className="text-[13px] leading-[17px] text-foreground">{label}</span>
        {source}
        {changed ? <Note filled>{changed}</Note> : null}
        {note ? <Note>{note}</Note> : null}
      </div>
      <div className="inline-flex max-w-[58%] shrink-0 items-center gap-1">
        {children}
        {unit ? <span className="shrink-0 text-[12px] text-muted-foreground">{unit}</span> : null}
      </div>
    </div>
  );
}

/** A value the page shows and does not change, in words, on the right of its row. */
export function InputText({ children, title, className }: { children: ReactNode; title?: string; className?: string }) {
  return (
    <span title={title ?? (typeof children === 'string' ? children : undefined)}
      className={cn('min-w-0 truncate text-right text-[12.5px] text-foreground', className)}>
      {children}
    </span>
  );
}

/** A heading over a group of inputs, in the pane's quiet weight. */
export function InputGroup({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) {
  const titleId = useId();
  return (
    <section aria-labelledby={title ? titleId : undefined} className={cn('flex flex-col', className)}>
      {title ? <div id={titleId} className="pb-0.5 text-[12px] font-semibold text-muted-foreground">{title}</div> : null}
      {children}
    </section>
  );
}
