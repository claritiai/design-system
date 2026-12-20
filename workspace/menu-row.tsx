// The lines of a panel that opens from a bar (DropPanel): where to go or what to do, each a name with a quiet line under
// it and a mark in front that says how it stands (done, to look at, its number in order, the one open now). A row is a
// link (`href`) or a button (`onSelect`); with neither it is said and not pressed. `MenuHeading` names the rows under it
// and `MenuRule` parts them.
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';

/** done: a tick; needs: it waits for the person (amber); here: the one open now; a number: its place in order; none: the
 *  room of a mark, so names line up. Left out, no room is taken. A screen reader hears what done and needs mean (`here` is
 *  the row's `active`). */
export type MenuMark = 'done' | 'needs' | 'here' | 'none' | number;

function Mark({ mark }: { mark: MenuMark }) {
  const box = 'mt-px grid size-[18px] shrink-0 place-items-center rounded-full text-[10.5px] font-semibold tabular-nums';
  if (mark === 'done') return <span className={cn(box, 'bg-status-pass-bg text-status-pass')}><Check aria-hidden className="size-3" strokeWidth={2.4} /><span className="sr-only">Done: </span></span>;
  if (mark === 'needs') return <span className={cn(box, 'border border-status-warn-border bg-status-warn-bg text-status-warn')}><span aria-hidden>!</span><span className="sr-only">Needs a look: </span></span>;
  if (mark === 'here') return <span aria-hidden className={cn(box, 'text-foreground')}><Check className="size-3.5" strokeWidth={2.2} /></span>;
  if (mark === 'none') return <span aria-hidden className={box} />;
  return <span aria-hidden className={cn(box, 'border border-border text-muted-foreground')}>{mark}</span>;
}

export function MenuRow({ mark, icon, title, sub, right, href, newTab, onSelect, active, quiet, className }: {
  mark?: MenuMark;
  /** An icon in place of the mark. */
  icon?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  /** On the right, quiet: a count, a tag, what it opens. */
  right?: ReactNode;
  href?: string;
  /** A link that opens a tab of its own (a document). */
  newTab?: boolean;
  onSelect?: () => void;
  /** The one open now. */
  active?: boolean;
  /** Not there yet: its words muted. */
  quiet?: boolean;
  className?: string;
}) {
  const inside = (
    <>
      {mark !== undefined ? <Mark mark={mark} /> : icon ? <span aria-hidden className="mt-px grid size-[18px] shrink-0 place-items-center text-muted-foreground [&_svg]:size-4">{icon}</span> : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn('truncate text-[13px] leading-5', quiet ? 'text-muted-foreground' : 'font-medium text-foreground', active && 'font-semibold')}
          title={typeof title === 'string' ? title : undefined}>{title}</span>
        {sub ? <span className="text-[11.5px] leading-4 text-muted-foreground [overflow-wrap:anywhere]">{sub}</span> : null}
      </span>
      {right != null ? <span className="shrink-0 self-center text-[11.5px] text-muted-foreground">{right}</span> : null}
    </>
  );
  const look = cn('flex w-full items-start gap-2.5 rounded-control px-2 py-1.5 text-left no-underline outline-none', active && 'bg-muted', className);
  const press = 'hover:bg-muted/70 focus-visible:bg-muted/70';
  if (href) return <a href={href} aria-current={active ? 'page' : undefined} {...(newTab ? { target: '_blank', rel: 'noopener' } : {})} className={cn(look, press)}>{inside}</a>;
  if (onSelect) return <button type="button" aria-current={active || undefined} onClick={onSelect} className={cn(look, press)}>{inside}</button>;
  return <div className={look}>{inside}</div>;
}

export function MenuHeading({ children, right, className }: { children: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-2 px-2 pb-1 pt-1.5 text-[11.5px] font-semibold text-muted-foreground', className)}>
      <span className="min-w-0 truncate">{children}</span>{right != null ? <span className="shrink-0 font-normal">{right}</span> : null}
    </div>
  );
}

export function MenuRule() {
  return <div role="separator" className="-mx-1.5 my-1.5 border-t border-border" />;
}
