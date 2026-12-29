'use client';

import React from 'react';
import { Settings, X } from 'lucide-react';
import type { EducationScoreLabel } from '@/types/resume';
import { EDUCATION_SCORE_LABEL_OPTIONS } from '@/lib/educationScore';

export const FLUENCY_LEVELS = [
  'Native',
  'Fluent',
  'Proficient',
  'Intermediate',
  'Basic',
] as const;

export const SKILL_LEVEL_OPTIONS = [
  'Beginner',
  'Elementary',
  'Intermediate',
  'Advanced',
  'Expert',
] as const;

const LEVEL_STYLE_OPTIONS = [
  { id: 'text', label: 'Text' },
  { id: 'bar', label: 'Bar' },
  { id: 'dots', label: '5 Dots' },
] as const;

export interface CanvasSettingsPopoverProps {
  sectionName: string;
  targetId: string;
  levelDisplayStyle?: 'text' | 'bar' | 'dots';
  onSetLevelDisplayStyle?: (style: 'text' | 'bar' | 'dots') => void;
  isSkillsGrouped?: boolean;
  onToggleSkillGrouping?: () => void;
  isTagSection?: boolean;
  isTagGrouped?: boolean;
  onToggleTagGrouping?: () => void;
  eduScoreLabel?: EducationScoreLabel;
  onSetEduScoreLabel?: (label: EducationScoreLabel) => void;
  onClose: () => void;
}

/**
 * Inline section customization popup rendered inside Canvas mode
 * for display/layout settings (level style, grouping, education score label).
 * Direct entry actions (+ Entry, move, duplicate, delete) live on the outer toolbar.
 */
export const CanvasSettingsPopover = React.memo(function CanvasSettingsPopover({
  sectionName,
  targetId,
  levelDisplayStyle,
  onSetLevelDisplayStyle,
  isSkillsGrouped,
  onToggleSkillGrouping,
  isTagSection,
  isTagGrouped,
  onToggleTagGrouping,
  eduScoreLabel,
  onSetEduScoreLabel,
  onClose,
}: CanvasSettingsPopoverProps) {
  const isEduScoreField = /^edu-\d+-gpa$/.test(targetId);

  return (
    <div
      onMouseDown={(e) => e.preventDefault()}
      className="pointer-events-auto mt-1.5 w-[268px] max-w-[calc(100vw-2rem)] rounded-xl bg-card border border-border shadow-xl p-2.5 space-y-2.5 text-xs"
      role="dialog"
      aria-label={`${sectionName} settings`}
    >
      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-border/70">
        <span className="inline-flex items-center gap-1.5 font-bold text-foreground truncate">
          <Settings className="w-3.5 h-3.5 text-[#14805a]" />
          <span className="truncate">{sectionName} settings</span>
        </span>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClose}
          className="p-0.5 rounded-full hover:bg-muted text-muted-foreground cursor-pointer"
          aria-label="Close settings"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {onSetLevelDisplayStyle && (
        <div className="space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Level Style
          </div>
          <div className="grid grid-cols-3 gap-1 bg-muted/60 rounded-lg p-0.5">
            {LEVEL_STYLE_OPTIONS.map((opt) => {
              const active = (levelDisplayStyle || 'text') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSetLevelDisplayStyle(opt.id)}
                  className={`py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0f2219] dark:bg-[#e9f2ed] text-[#f3f6f4] dark:text-[#0f2219]'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sectionName === 'Skills' && onToggleSkillGrouping && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-foreground">Group by category</span>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onToggleSkillGrouping}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer transition-colors ${
              isSkillsGrouped
                ? 'bg-[#10b981] text-white'
                : 'bg-muted text-foreground hover:bg-secondary'
            }`}
          >
            {isSkillsGrouped ? 'Grouped' : 'Flat'}
          </button>
        </div>
      )}

      {isTagSection && onToggleTagGrouping && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-foreground">Group tags</span>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onToggleTagGrouping}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer transition-colors ${
              isTagGrouped
                ? 'bg-[#10b981] text-white'
                : 'bg-muted text-foreground hover:bg-secondary'
            }`}
          >
            {isTagGrouped ? 'Grouped' : 'Flat'}
          </button>
        </div>
      )}

      {isEduScoreField && onSetEduScoreLabel && (
        <div className="space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Score Label
          </div>
          <div className="grid grid-cols-3 gap-1">
            {EDUCATION_SCORE_LABEL_OPTIONS.map((opt) => {
              const active = (eduScoreLabel || 'GPA') === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSetEduScoreLabel(opt.value)}
                  className={`py-1 px-1.5 rounded-md text-[10px] font-semibold cursor-pointer transition-colors border ${
                    active
                      ? 'bg-[#10b981] text-white border-[#10b981]'
                      : 'bg-muted/60 text-foreground border-border/60 hover:bg-secondary'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
