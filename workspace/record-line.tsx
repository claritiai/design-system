// One line inside a record's panel (RecordRow `panel`): something the record holds (a design of a model, say), its name
// with a quiet line under it, small tags after the name and its actions on the right. Lines follow one another under a
// thin rule; on a narrow screen the actions go under the name.
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';

export function RecordLine({ title, detail, tags, actions, className }: {
  title: ReactNode;
  /** One quiet line under the name: when, by whom. */
  detail?: ReactNode;
  /** Small tags beside the name (Badge). */
  tags?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('grid grid-cols-1 items-center gap-x-3 gap-y-1.5 border-t border-border/60 py-2 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto]', className)}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="min-w-0 text-[13px] font-medium text-foreground [overflow-wrap:anywhere]">{title}</span>
          {tags}
        </div>
        {detail ? <div className="text-[12px] text-muted-foreground [overflow-wrap:anywhere]">{detail}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div> : null}
    </div>
  );
}
