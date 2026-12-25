'use client';

import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import type { EducationScoreLabel, ResumeData } from '@/types/resume';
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
  currentSkillLevel?: string;
  onSetSkillLevel?: (level: string) => void;
  currentFluency?: string;
  onSetFluency?: (level: string) => void;
  eduScoreLabel?: EducationScoreLabel;
  onSetEduScoreLabel?: (label: EducationScoreLabel) => void;
  onAddEntry?: () => void;
  canMove: boolean;
  moveBounds: { canMoveUp: boolean; canMoveDown: boolean };
  onMoveOrDuplicate: (action: 'up' | 'down' | 'duplicate') => void;
  itemDelete: { label: string; apply: () => Partial<ResumeData> } | null;
  onDeleteItem: (apply: () => Partial<ResumeData>) => void;
  onClose: () => void;
}

/**
 * Inline section customization & entry-actions popup rendered inside Canvas mode
 * so users never have to jump back to Form mode for section settings.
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
  currentSkillLevel,
  onSetSkillLevel,
  currentFluency,
  onSetFluency,
  eduScoreLabel,
  onSetEduScoreLabel,
  onAddEntry,
  canMove,
  moveBounds,
  onMoveOrDuplicate,
  itemDelete,
  onDeleteItem,
  onClose,
}: CanvasSettingsPopoverProps) {
  const isSkillItem = /^skill-\d+-item-\d+$/.test(targetId);
  const isLangItem = targetId.startsWith('lang-');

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

      {isSkillItem && onSetSkillLevel && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-foreground">Skill level</span>
          <select
            aria-label="Skill level in settings"
            value={currentSkillLevel || ''}
            onChange={(e) => onSetSkillLevel(e.target.value)}
            className="px-2 py-1 rounded-md bg-muted text-foreground text-[11px] font-semibold border border-border/60 cursor-pointer focus:outline-none"
          >
            <option value="">No level</option>
            {SKILL_LEVEL_OPTIONS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>
      )}

      {isLangItem && onSetFluency && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-foreground">Fluency</span>
          <select
            aria-label="Language fluency in settings"
            value={currentFluency || ''}
            onChange={(e) => onSetFluency(e.target.value)}
            className="px-2 py-1 rounded-md bg-muted text-foreground text-[11px] font-semibold border border-border/60 cursor-pointer focus:outline-none"
          >
            <option value="" disabled>
              Select...
            </option>
            {FLUENCY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>
      )}

      {onSetEduScoreLabel && (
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

      {(onAddEntry || canMove || itemDelete) && (
        <div className="pt-1.5 border-t border-border/70 grid grid-cols-2 gap-1">
          {onAddEntry && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onClose();
                onAddEntry();
              }}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-[#10b981]/10 hover:bg-[#10b981]/20 text-[#0f766e] dark:text-[#5ad1a2] text-[11px] font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add entry</span>
            </button>
          )}
          {canMove && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onClose();
                onMoveOrDuplicate('duplicate');
              }}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-muted hover:bg-secondary text-foreground text-[11px] font-semibold cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>Duplicate</span>
            </button>
          )}
          {canMove && moveBounds.canMoveUp && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onClose();
                onMoveOrDuplicate('up');
              }}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-muted hover:bg-secondary text-foreground text-[11px] font-semibold cursor-pointer"
            >
              <ArrowUp className="w-3 h-3" />
              <span>Move up</span>
            </button>
          )}
          {canMove && moveBounds.canMoveDown && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onClose();
                onMoveOrDuplicate('down');
              }}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-muted hover:bg-secondary text-foreground text-[11px] font-semibold cursor-pointer"
            >
              <ArrowDown className="w-3 h-3" />
              <span>Move down</span>
            </button>
          )}
          {itemDelete && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onClose();
                onDeleteItem(itemDelete.apply);
              }}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 text-rose-600 text-[11px] font-semibold cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Delete</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
});
