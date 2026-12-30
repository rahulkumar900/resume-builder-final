'use client';

import React from 'react';
import { Wand2, X } from 'lucide-react';

export interface CanvasHoverIssueData {
  kind: 'weak' | 'metric' | 'empty';
  title: string;
  reason: string;
  pos: { top: number; left: number };
  quickFix?: {
    label: string;
    replacement: string;
  };
}

interface CanvasHoverIssueCardProps {
  issue: CanvasHoverIssueData;
  popupRef: React.RefObject<HTMLDivElement | null>;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onQuickFix: () => void;
  onQuickSuggest: () => void;
  onClose?: () => void;
}

export function CanvasHoverIssueCard({
  issue,
  popupRef,
  onMouseEnter,
  onMouseLeave,
  onQuickFix,
  onQuickSuggest,
  onClose,
}: CanvasHoverIssueCardProps) {
  const dotClass =
    issue.kind === 'weak'
      ? 'bg-amber-500'
      : issue.kind === 'metric'
      ? 'bg-indigo-500'
      : 'bg-rose-500';

  return (
    <div
      ref={popupRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ top: `${issue.pos.top}px`, left: `${issue.pos.left}px` }}
      className="fixed z-40 w-[290px] max-w-[calc(100vw-2rem)] rounded-xl bg-card/95 backdrop-blur-md border border-border shadow-xl px-3 py-2.5 space-y-1.5 animate-in fade-in zoom-in-95 duration-100"
    >
      <div className="flex items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-foreground">
          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
          {issue.title}
        </span>

        <div className="flex items-center gap-1">
          {issue.quickFix && (
            <button
              type="button"
              onClick={onQuickFix}
              className="px-2 py-0.5 rounded-full bg-[#14805a] hover:bg-[#0c5c40] text-white text-[10px] font-semibold cursor-pointer"
            >
              Fix
            </button>
          )}
          {issue.kind !== 'empty' && (
            <button
              type="button"
              onClick={onQuickSuggest}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#f2b632] hover:bg-[#ffc94d] text-[#0f2219] text-[10px] font-bold cursor-pointer"
            >
              <Wand2 className="w-2.5 h-2.5" />
              <span>Suggest</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-0.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Close issue card"
              title="Close"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground leading-relaxed whitespace-pre-line">{issue.reason}</p>
    </div>
  );
}
