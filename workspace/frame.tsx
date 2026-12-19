'use client';
// The frame of a design workspace: the 3D view in the middle and, on the right, a pane with a Parameters tab and a
// Results tab. The pane has a handle on its header that hides it and, while it is hidden, a chip on the viewer's edge
// that brings it back, with a count when the app gives one. Hidden, the pane stays mounted, so a form keeps its state
// and both tabs keep theirs across a switch. While the pane is open a strip of stats can sit under the viewer; while it
// is hidden a pill over the viewer can carry a summary and the action that runs the check, so the page is never without
// one. Below the md width the open pane covers the viewer, and a window that narrows to it closes the pane.
//
// The frame knows nothing about the app around it: the app may put its header row and a banner above the body
// (`header`, `banner`), dock panels left of the viewer in the same row (`leftDock`, a chat say), and add its dialogs
// after the body (`children`). Without any of them it is the viewer and its pane alone. The app owns whether the pane is open and which tab shows;
// `useWorkspacePane` keeps the open state in the browser's storage.
import { PanelRightClose, Pencil } from 'lucide-react';
import { createElement, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../shell/cn';

export type WorkspaceTab = 'parameters' | 'results';

/** Below this window width the open pane covers the viewer (the `max-md` rules below). */
const NARROW = 767;

/** Whether the pane was left open under `key`; open when nothing was kept, or the storage cannot be read. */
export function readPaneOpen(key: string): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

/** Keeps whether the pane is open under `key`. Storage that cannot be written leaves the choice to this page. */
export function persistPaneOpen(key: string, open: boolean): void {
  try {
    window.localStorage.setItem(key, String(open));
  } catch {
    /* private mode and the like: the choice lasts this page */
  }
}

/**
 * Whether the right pane is open, and the call that opens or closes it and keeps the choice under `storageKey`. The
 * first view reads the kept choice (open when there is none), unless `initial` sets it: true opens the pane and false
 * closes it, without reading what was kept.
 */
export function useWorkspacePane(storageKey: string, initial?: boolean): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(initial ?? true);
  useEffect(() => {
    if (initial !== undefined) return;
    setOpen(readPaneOpen(storageKey));
  }, [initial, storageKey]);
  const change = useCallback((next: boolean) => {
    setOpen(next);
    persistPaneOpen(storageKey, next);
  }, [storageKey]);
  return [open, change];
}

/** One tab of the right pane, for a frame whose pane is not Parameters and Results (`paneTabs`). */
export interface WorkspacePaneTab<T extends string = string> {
  id: T;
  label: ReactNode;
  content: ReactNode;
}

export interface WorkspaceFrameProps<T extends string = WorkspaceTab> {
  /** Above the body, across the frame: the app's header row. */
  header?: ReactNode;
  /** Under the header, across the frame: a banner (an error, say). */
  banner?: ReactNode;
  /** Fills its container instead of the window's height. */
  embedded?: boolean;
  /**
   * Left of the viewer, in the same row and in this order: what the app docks there (its chat panel, say), each with
   * its own key. They are the row's first children, as the viewer and the pane are its last.
   */
  leftDock?: readonly ReactNode[];
  /** The centre: the 3D view and whatever the page draws over it. */
  viewer: ReactNode;
  /** Nothing to show yet: the viewer and the pane stay mounted but hidden, and the left dock has the row. */
  empty?: boolean;
  /** Whether the right pane shows. */
  paneOpen: boolean;
  /** From the pane's hide handle, the edge chip, and a window that narrows below md. */
  onPaneOpenChange: (open: boolean) => void;
  tab: T;
  onTabChange: (tab: T) => void;
  parameters?: ReactNode;
  results?: ReactNode;
  /**
   * The pane's own tabs, in place of Parameters and Results (a viewer with no check, say). One tab shows as the pane's
   * title, with no switch.
   */
  paneTabs?: readonly WorkspacePaneTab<T>[];
  /** What the edge chip and the hide handle call the pane ("Parameters" by default). */
  paneLabel?: string;
  /** The edge chip's icon (a pencil by default). */
  paneIcon?: ReactNode;
  /** How the pane's tabs look: one filled among them (the default), or words with a line under the one shown. */
  tabLook?: 'filled' | 'underline';
  /** The pane's width in pixels; 380 by default. */
  paneWidth?: number;
  /** A window that narrows to this width closes the pane; 767 by default, where the open pane covers the viewer. */
  foldBelow?: number;
  /** Beside the Results tab's label (ResultsTabBadge). */
  resultsBadge?: ReactNode;
  /** A count on the edge chip that brings the pane back (values to review, say); none at zero. */
  paneBadgeCount?: number;
  /** Under the viewer while the pane is open (ViewerStatStrip). */
  statStrip?: ReactNode;
  /** In the pill over the viewer while the pane is hidden: a summary of the result. */
  dockedSummary?: ReactNode;
  /** In the same pill: the action that runs the check. */
  dockedAction?: ReactNode;
  /** After the body, inside the frame: the app's dialogs. */
  children?: ReactNode;
}

export function WorkspaceFrame<T extends string = WorkspaceTab>({
  header,
  banner,
  embedded,
  leftDock = [],
  viewer,
  empty,
  paneOpen,
  onPaneOpenChange,
  tab,
  onTabChange,
  parameters,
  results,
  paneTabs,
  paneLabel = 'Parameters',
  paneIcon,
  tabLook = 'filled',
  paneWidth = 380,
  foldBelow = NARROW,
  resultsBadge,
  paneBadgeCount = 0,
  statStrip,
  dockedSummary,
  dockedAction,
  children,
}: WorkspaceFrameProps<T>) {
  const tabs: readonly WorkspacePaneTab<T>[] = paneTabs ?? [
    { id: 'parameters' as T, label: 'Parameters', content: parameters },
    { id: 'results' as T, label: <>Results{resultsBadge}</>, content: results },
  ];
  const change = useRef(onPaneOpenChange);
  change.current = onPaneOpenChange;
  useEffect(() => {
    if (empty) return;
    const narrow = window.matchMedia(`(max-width: ${foldBelow}px)`);
    const update = () => {
      if (narrow.matches) change.current(false);
    };
    update();
    narrow.addEventListener('change', update);
    return () => narrow.removeEventListener('change', update);
  }, [empty, foldBelow]);

  const underline = tabLook === 'underline';
  const centre = (
    <div className="flex-1 min-w-0 flex flex-col relative"
      style={empty ? { display: 'none' } : undefined}>
      <div className="flex-1 relative min-h-0 overflow-hidden bg-card">
        {viewer}

        {/* The edge chip that brings the pane back */}
        {!paneOpen && (
          <button
            onClick={() => onPaneOpenChange(true)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center gap-1.5 bg-card border border-border rounded-full px-3.5 py-2 shadow-raised hover:bg-muted/60 transition-colors"
            data-testid="reopen-params-chip"
            title={`Show ${paneLabel.toLowerCase()}`}
          >
            {paneIcon ?? <Pencil className="w-3 h-3 text-foreground" />}
            <span className="text-xs font-medium text-foreground">{paneLabel}</span>
            {paneBadgeCount > 0 && (
              <span className="text-[9px] font-semibold text-assumed bg-assumed-bg rounded-full px-1.5 py-px font-mono" data-testid="params-assumed-badge">
                {paneBadgeCount}
              </span>
            )}
          </button>
        )}

        {/* The pill over the viewer while the pane is hidden */}
        {!paneOpen && (dockedSummary || dockedAction) && (
          <div
            // bottom-16 clears the viewer's own bottom-left toolbar pill
            className="absolute left-1/2 bottom-16 -translate-x-1/2 z-20 flex items-center gap-3.5 bg-card border border-border/80 rounded-surface py-2 pl-4 pr-2 shadow-overlay"
            data-testid="docked-run-pill"
          >
            {dockedSummary}
            {dockedSummary && dockedAction && <span className="w-px h-5 bg-border" />}
            {dockedAction}
          </div>
        )}
      </div>

      {/* The stats under the viewer, while the pane is open */}
      {paneOpen && statStrip && (
        <div className="shrink-0 mt-2">
          {statStrip}
        </div>
      )}
    </div>
  );

  // The right pane: Parameters | Results, mounted while hidden.
  const pane = (
    <div
      className={cn('relative shrink-0 flex-col min-h-0', !empty && 'max-md:absolute max-md:inset-0 max-md:z-30 max-md:!w-full')}
      style={{ width: paneWidth, display: paneOpen && !empty ? 'flex' : 'none' }}
      data-testid="right-pane"
    >
      <div className="flex-1 flex flex-col min-h-0 bg-card border-l border-border/50 overflow-hidden">
        {/* The tabs and the handle that hides the pane */}
        <div className={cn('shrink-0 flex items-center gap-1.5 px-3 border-b', underline ? 'h-11 border-border' : 'py-2.5 border-border/50')}>
          {tabs.length > 1 ? (
            <span className={underline ? 'flex h-full min-w-0 flex-1 gap-5 px-1' : 'inline-flex bg-muted rounded-control p-0.5 flex-1'}>
              {tabs.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => onTabChange(id)}
                  data-testid={`right-tab-${id}`}
                  aria-pressed={tab === id}
                  className={underline ? cn(
                    '-mb-px inline-flex items-center gap-1.5 border-b-2 text-[13.5px] transition-colors',
                    tab === id ? 'border-foreground font-medium text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                  ) : cn(
                    'flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-tight transition-colors',
                    tab === id
                      ? 'text-foreground bg-card shadow-hairline'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </span>
          ) : (
            <span className={cn('min-w-0 flex-1 truncate px-1 font-semibold text-foreground', underline ? 'text-[15px]' : 'text-xs')}>{tabs[0]?.label}</span>
          )}
          <button
            onClick={() => onPaneOpenChange(false)}
            className="p-1 rounded-tight text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors"
            title={`Hide ${paneLabel.toLowerCase()}`}
            aria-label={`Hide ${paneLabel.toLowerCase()}`}
            data-testid="collapse-params"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>

        {/* Every tab stays mounted: a form keeps its state across a switch */}
        {tabs.map(({ id, content }) => (
          <div key={id} className="flex-1 min-h-0 flex-col" style={{ display: tab === id || tabs.length === 1 ? 'flex' : 'none' }}>
            {content}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={cn('flex flex-col bg-background overflow-hidden', embedded ? 'h-full' : 'h-dvh')}>
      {header}
      {banner}
      {/* The row: what the app docks left, the viewer and the pane, siblings in one list. */}
      {createElement('div', { className: 'relative flex-1 flex min-h-0' }, ...leftDock, centre, pane)}
      {children}
    </div>
  );
}
