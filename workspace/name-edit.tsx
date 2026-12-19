'use client';
// A name a person may change where it stands (a folder's, a record's, the page's title): the words, and a pencil that
// turns them into a field. Enter or leaving the field keeps the new name, Escape keeps the old one, and an unchanged or
// empty name changes nothing. The app says how large the words are (`className`); the field takes the same size.
import { Pencil } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../shell/cn';

export function NameEdit({ name, href, onRename, label = 'Rename', after, className }: {
  name: string;
  /** The name opens this (a row's record); the pencil stays beside it. */
  href?: string;
  /** Given, the pencil shows (on hover, and always to the keyboard); without it the name is plain words. */
  onRename?: (name: string) => void;
  /** What the pencil and the field are called to a screen reader ("Rename the project"). */
  label?: string;
  /** Right after the name: a quiet fact (its revision, say). */
  after?: ReactNode;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (draft != null) input.current?.select(); }, [draft != null]);   // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => {
    const next = draft?.replace(/\s+/g, ' ').trim();
    if (next && next !== name) onRename?.(next);
    setDraft(null);
  };
  const keys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); save(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setDraft(null); }
  };
  if (draft != null) {
    return (
      <input ref={input} aria-label={label} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={keys} onBlur={save}
        className={cn('h-7 w-full min-w-0 max-w-md rounded-tight border border-border bg-card px-1.5 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50', className)} />
    );
  }
  return (
    <span className={cn('group/name inline-flex min-w-0 max-w-full items-center gap-1.5', className)}>
      {href ? <a href={href} className="min-w-0 truncate rounded-tight text-inherit no-underline outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50">{name}</a>
        : <span className="min-w-0 truncate">{name}</span>}
      {after ? <span className="shrink-0 text-[12px] font-normal text-muted-foreground">{after}</span> : null}
      {onRename ? (
        // no room taken until the name is hovered or the pencil has focus, so nothing after the name moves away from it
        <button type="button" aria-label={label} title="Rename" onClick={() => setDraft(name)}
          className="-ml-1.5 grid h-6 w-0 shrink-0 place-items-center overflow-hidden rounded-tight text-muted-foreground opacity-0 hover:bg-muted hover:text-foreground focus-visible:ml-0 focus-visible:w-6 focus-visible:opacity-100 group-hover/name:ml-0 group-hover/name:w-6 group-hover/name:opacity-100 [@media(hover:none)]:ml-0 [@media(hover:none)]:w-6 [@media(hover:none)]:opacity-100">
          <Pencil className="size-3" />
        </button>
      ) : null}
    </span>
  );
}
