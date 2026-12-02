// A group of records on a list page, as one card: its icon and name, small tags after the name, a quiet fact on the right
// (who, when) and its own actions, then its records as lines (RecordLine) under a thin rule. For a folder of records (a
// project and the models in it) where a card per record would be too heavy.
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';

export function RecordGroup({ icon, title, tags, meta, actions, children, className }: {
  icon?: ReactNode;
  title: ReactNode;
  /** Small tags beside the name (Badge). */
  tags?: ReactNode;
  /** A quiet fact on the right of the name: who, when. */
  meta?: ReactNode;
  actions?: ReactNode;
  /** Its records, each a RecordLine. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('rounded-surface border border-border bg-card px-4 pb-1.5 pt-2.5', className)}>
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 pb-2">
        {icon ? <span aria-hidden className="grid size-5 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4">{icon}</span> : null}
        <h2 className="m-0 min-w-0 text-[14.5px] font-semibold text-foreground [overflow-wrap:anywhere]">{title}</h2>
        {tags}
        {meta || actions ? (
          <div className="ml-auto flex items-center gap-2 text-[12px] text-muted-foreground">{meta}{actions}</div>
        ) : null}
      </div>
      {children ? <div className="border-t border-border/60">{children}</div> : null}
    </section>
  );
}
