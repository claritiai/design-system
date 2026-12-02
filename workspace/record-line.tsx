// One line of a list of records (a RecordGroup's, or inside a record's panel): its name with a quiet line under it, small
// tags after the name and its actions on the right, lines following one another under a thin rule. It may lead with an
// icon, or with an arrow that folds open what it holds (`onToggle`, `open`): that opens under the line, indented behind
// a rule, and may be lines of its own (a model's designs) or anything the app puts there (who it is shared with).
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';

export function RecordLine({ title, detail, tags, actions, icon, open, onToggle, toggleLabel, children, className }: {
  title: ReactNode;
  /** One quiet line under the name: when, by whom. */
  detail?: ReactNode;
  /** Small tags beside the name (Badge). */
  tags?: ReactNode;
  actions?: ReactNode;
  /** Leads the line when it has nothing to fold open. */
  icon?: ReactNode;
  /** Given, an arrow leads the line and folds `children` open or shut. */
  onToggle?: () => void;
  open?: boolean;
  /** What the arrow is called to a screen reader ("Designs of Block A"). */
  toggleLabel?: string;
  /** Shown under the line, indented, while it is open (without `onToggle`: whenever given). */
  children?: ReactNode;
  className?: string;
}) {
  const lead = onToggle ? (
    <button type="button" aria-expanded={!!open} aria-label={toggleLabel ?? 'Show what it holds'} onClick={onToggle}
      className="grid size-5 shrink-0 place-items-center rounded-tight text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
      <ChevronRight className={cn('size-3.5 transition-transform', open && 'rotate-90')} />
    </button>
  ) : icon ? <span aria-hidden className="grid size-5 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4">{icon}</span> : null;
  const shown = children && (onToggle ? open : true);
  return (
    <div className={cn('border-t border-border/60 py-2 first:border-t-0', className)}>
      <div className={cn('grid items-center gap-x-2.5', lead ? 'grid-cols-[auto_minmax(0,1fr)_auto]' : 'grid-cols-[minmax(0,1fr)_auto]')}>
        {lead}
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="min-w-0 text-[13px] font-medium text-foreground [overflow-wrap:anywhere]">{title}</span>
            {tags}
          </div>
          {detail ? <div className="text-[12px] text-muted-foreground [overflow-wrap:anywhere]">{detail}</div> : null}
        </div>
        {actions ? <div className="flex items-center justify-end gap-1">{actions}</div> : <span />}
      </div>
      {shown ? <div className={cn('mt-1.5 border-l border-border pl-3.5', lead ? 'ml-2.5' : '')}>{children}</div> : null}
    </div>
  );
}
