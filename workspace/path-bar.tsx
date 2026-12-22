// The one bar over a workspace: the way home, the path to what is open (each part usually a DropPanel: its neighbours,
// what can be done with it), and on the right one quiet line (when it last changed and by whom) and the actions. It is a
// single line at every width: the parts of the path shorten first, `wide` parts and the quiet line go on a narrow one.
// Given the app's name (`product`), the way home is the mark and that name, as TopBar's is. The app serves brand/ at
// /brand/.
import { LayoutGrid } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { cn } from '../shell/cn';

export type PathPart = { key: string; part: ReactNode;
  /** Left out on a narrow bar (what the rest of the path already says). */
  wide?: boolean };

export function PathBar({ homeHref, homeLabel = 'Home', product, title, path = [], children, note, noteTitle, actions, className }: {
  homeHref: string;
  homeLabel?: string;
  /** The app's name: the way home is then the mark and this name (the name from `sm`), and on the home page the mark
   *  stands before its `title`. */
  product?: string;
  /** On the home page itself: its name, in place of the way home. */
  title?: ReactNode;
  path?: readonly PathPart[];
  /** Between the path and the right side: a search field, say. */
  children?: ReactNode;
  note?: ReactNode;
  /** More about the note, on hover. */
  noteTitle?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    // z-40: what drops from the bar stays over a pane that covers the page on a narrow screen (z-30)
    <header className={cn('relative z-40 flex h-12 shrink-0 items-center gap-1 border-b border-border bg-card px-2.5', className)}>
      {title ? <span className="flex shrink-0 items-center gap-2 px-1.5 text-[15px] font-semibold text-foreground">{product ? <Mark /> : null}<span>{title}</span></span>
        : product ? (
        <a href={homeHref} aria-label={`${product}: ${homeLabel}`} title={homeLabel}
          className="flex h-8 shrink-0 items-center gap-2 rounded-control px-1.5 text-[15px] font-semibold text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50">
          <Mark />
          <span className="max-sm:hidden">{product}</span>
        </a>
      ) : (
        <a href={homeHref} aria-label={homeLabel} title={homeLabel}
          className="grid size-8 shrink-0 place-items-center rounded-control text-foreground/75 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
          <LayoutGrid aria-hidden className="size-4" />
        </a>
      )}
      {product && !title && path.length ? <span aria-hidden className={cn('shrink-0 px-0.5 text-[13px] text-border', path.every(p => p.wide) && 'max-md:hidden')}>/</span> : null}
      {path.length ? (
        <nav aria-label="Where you are" className="flex min-w-0 items-center gap-0.5">
          {path.map((x, i) => (
            <Fragment key={x.key}>
              {i ? <span aria-hidden className={cn('shrink-0 text-[13px] text-border', (x.wide || path.slice(0, i).every(p => p.wide)) && 'max-md:hidden')}>/</span> : null}
              <span className={cn('flex min-w-0', i === path.length - 1 ? 'shrink-[1]' : 'shrink-[3]', x.wide && 'max-md:hidden')}>{x.part}</span>
            </Fragment>
          ))}
        </nav>
      ) : null}
      {children}
      <span className="min-w-2 flex-1" />
      {note ? <span title={noteTitle} className="shrink-0 px-2 text-[12px] text-muted-foreground max-lg:hidden">{note}</span> : null}
      {actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
    </header>
  );
}

/** The mark, in the ink of the theme it is on. */
function Mark() {
  return (
    <>
      <img src="/brand/clariti-mark.svg" alt="" width={24} height={24} className="size-6 dark:hidden" />
      <img src="/brand/clariti-mark-paper.svg" alt="" width={24} height={24} className="hidden size-6 dark:block" />
    </>
  );
}
