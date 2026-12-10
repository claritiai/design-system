// A section of a pane that never folds: CollapsibleSection's heading and frame with no chevron, its content always
// shown, for what the person should see without opening anything (what the view shows and what each colour means).
import type { ReactNode } from 'react';
import { cn } from '../shell/cn';

export function PaneSection({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn('border-b border-border/50', className)}>
      <h2 className="m-0 px-3 py-2.5 text-[12px] font-semibold text-foreground">{title}</h2>
      <div className="px-3 pb-3 pt-1">{children}</div>
    </section>
  );
}
