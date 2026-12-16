'use client';

import React from 'react';
import { Plus, ArrowUp, ArrowDown, EyeOff } from 'lucide-react';
import { ResumeSectionId } from '@/types/resume';
import { SectionHeadingMatch } from './types';

interface CanvasSectionToolbarProps {
  match: SectionHeadingMatch;
  pos: { top: number; left: number };
  linePos?: { top: number; left: number; width: number };
  isLastBlock: boolean;
  canAddBlock: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  hideSectionPill?: boolean;
  sectionBarRef: React.RefObject<HTMLDivElement | null>;
  sectionLineRef?: React.RefObject<HTMLDivElement | null>;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onLineMouseEnter?: () => void;
  onLineMouseLeave?: () => void;
  onAddItem: (sectionId: ResumeSectionId) => void;
  onMoveSection: (sectionId: ResumeSectionId, direction: 'up' | 'down') => void;
  onHideSection: (sectionId: ResumeSectionId) => void;
  onOpenAddSectionAfter: (afterSectionId: ResumeSectionId, afterLabel: string) => void;
}

export function CanvasSectionToolbar({
  match,
  pos,
  linePos,
  isLastBlock,
  canAddBlock,
  canMoveUp,
  canMoveDown,
  hideSectionPill = false,
  sectionBarRef,
  sectionLineRef,
  onMouseEnter,
  onMouseLeave,
  onLineMouseEnter,
  onLineMouseLeave,
  onAddItem,
  onMoveSection,
  onHideSection,
  onOpenAddSectionAfter,
}: CanvasSectionToolbarProps) {
  return (
    <>
      {!hideSectionPill && (
        <div
          ref={sectionBarRef}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          style={{
            top: `${pos.top}px`,
            left: `${pos.left}px`,
          }}
          className="fixed z-50 inline-flex items-center gap-1 rounded-full bg-card/95 backdrop-blur-md border border-border shadow-lg px-2 py-1 animate-in fade-in zoom-in-95 duration-150"
        >
        <span className="px-2 py-0.5 rounded-full bg-[#0f2219] dark:bg-[#e9f2ed] text-[#f3f6f4] dark:text-[#0f2219] text-[10px] font-bold">
          {match.label}
        </span>

        {canAddBlock && isLastBlock && (
          <button
            type="button"
            onClick={() => onAddItem(match.sectionId)}
            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#14805a] hover:bg-[#0c5c40] text-white text-[10px] font-semibold cursor-pointer"
            title={`Add another ${match.label.toLowerCase()} entry`}
          >
            <Plus className="w-3 h-3" />
            <span>Add</span>
          </button>
        )}

        {canMoveUp && (
          <button
            type="button"
            onClick={() => onMoveSection(match.sectionId, 'up')}
            className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
            title="Move section up"
          >
            <ArrowUp className="w-3 h-3" />
          </button>
        )}

        {canMoveDown && (
          <button
            type="button"
            onClick={() => onMoveSection(match.sectionId, 'down')}
            className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
            title="Move section down"
          >
            <ArrowDown className="w-3 h-3" />
          </button>
        )}

        <button
          type="button"
          onClick={() => onHideSection(match.sectionId)}
          className="p-1 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/40 text-muted-foreground hover:text-rose-600 cursor-pointer"
          title="Hide this section"
        >
          <EyeOff className="w-3 h-3" />
        </button>
        </div>
      )}

      {/* Line with centered circular + button after the hovered section to add a new section */}
      {linePos && linePos.width > 40 && (
        <div
          ref={sectionLineRef}
          onMouseEnter={onLineMouseEnter || onMouseEnter}
          onMouseLeave={onLineMouseLeave || onMouseLeave}
          style={{
            top: `${linePos.top}px`,
            left: `${linePos.left}px`,
            width: `${linePos.width}px`,
          }}
          className="fixed z-50 flex items-center justify-center pointer-events-none group py-1.5 -translate-y-1/2"
        >
          <div className="w-full h-px bg-[#14805a]/30 group-hover:bg-[#14805a]/70 transition-colors" />
          <button
            type="button"
            onClick={() => onOpenAddSectionAfter(match.sectionId, match.label)}
            className="pointer-events-auto absolute w-6 h-6 rounded-full bg-card border border-[#14805a]/45 hover:border-[#14805a] hover:bg-[#14805a] text-[#14805a] hover:text-white flex items-center justify-center shadow-sm cursor-pointer transition-all hover:scale-110"
            title={`Add section after ${match.label}`}
            aria-label={`Add section after ${match.label}`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
}
