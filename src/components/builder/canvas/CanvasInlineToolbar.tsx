'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Plus,
  X,
  Trash2,
  Settings,
  Check,
  Wand2,
  ArrowUp,
  ArrowDown,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  RemoveFormatting,
  Type,
  Link2,
  Calendar,
  Layers,
  Copy,
} from 'lucide-react';
import { EducationScoreLabel, ResumeData } from '@/types/resume';
import { EDUCATION_SCORE_LABEL_OPTIONS } from '@/lib/educationScore';
import { AiTone } from '@/lib/ai/types';
import { CanvasEditTarget } from './types';
import {
  deleteCanvasItemById,
  getCanvasItemDateTarget,
  getCanvasItemMoveBounds,
  moveOrDuplicateCanvasItem,
} from './itemMutations';
import { isPlaceholderText } from './placeholders';
import { CanvasDatePopover, MONTHS } from './CanvasDatePopover';
import { CanvasSettingsPopover, FLUENCY_LEVELS, SKILL_LEVEL_OPTIONS } from './CanvasSettingsPopover';
import { CanvasAiPopover } from './CanvasAiPopover';

const FORMAT_COMMANDS = [
  { cmd: 'bold', title: 'Bold (Ctrl+B)', Icon: Bold },
  { cmd: 'underline', title: 'Underline (Ctrl+U)', Icon: Underline },
  { cmd: 'italic', title: 'Italic (Ctrl+I)', Icon: Italic },
  { cmd: 'insertUnorderedList', title: 'Bullet list', Icon: List },
  { cmd: 'insertOrderedList', title: 'Numbered list', Icon: ListOrdered },
] as const;

interface CanvasInlineToolbarProps {
  activeTarget: CanvasEditTarget;
  pos: { top: number; left: number; maxWidth?: number; placement?: 'above' | 'below' };
  toolbarRef: React.RefObject<HTMLDivElement | null>;
  activeElRef: React.RefObject<HTMLElement | null>;
  resume: ResumeData;
  aiOpen: boolean;
  aiLoading: boolean;
  aiTone: AiTone;
  aiSuggestions: string[];
  onCloseAi: () => void;
  onFetchAi: (target: CanvasEditTarget, tone?: AiTone) => void;
  onApplyAi: (suggestion: string) => void;
  onCommitAndClose: () => void;
  onAddBullet: () => void;
  onAddEntry?: () => void;
  isSkillsGrouped?: boolean;
  onToggleSkillGrouping?: () => void;
  isTagSection?: boolean;
  isTagGrouped?: boolean;
  onToggleTagGrouping?: () => void;
  currentFluency?: string;
  onSetFluency?: (level: string) => void;
  currentSkillLevel?: string;
  onSetSkillLevel?: (level: string) => void;
  levelDisplayStyle?: 'text' | 'bar' | 'dots';
  onSetLevelDisplayStyle?: (style: 'text' | 'bar' | 'dots') => void;
  eduScoreLabel?: EducationScoreLabel;
  onSetEduScoreLabel?: (label: EducationScoreLabel) => void;
  onMoveOrDuplicate: (action: 'up' | 'down' | 'duplicate') => void;
  onDeleteItem: (apply: () => Partial<ResumeData>) => void;
  onUpdateDate?: (patch: Partial<ResumeData>, closeAfter?: boolean, nextDisplayText?: string) => void;
  onToggleList?: (listType: 'ul' | 'ol') => void;
  onOpenInForm: (step: string) => void;
}

export function CanvasInlineToolbar({
  activeTarget,
  pos,
  toolbarRef,
  activeElRef,
  resume,
  aiOpen,
  aiLoading,
  aiTone,
  aiSuggestions,
  onCloseAi,
  onFetchAi,
  onApplyAi,
  onCommitAndClose,
  onAddBullet,
  onAddEntry,
  isSkillsGrouped,
  onToggleSkillGrouping,
  isTagSection,
  isTagGrouped,
  onToggleTagGrouping,
  currentFluency,
  onSetFluency,
  currentSkillLevel,
  onSetSkillLevel,
  levelDisplayStyle,
  onSetLevelDisplayStyle,
  eduScoreLabel,
  onSetEduScoreLabel,
  onMoveOrDuplicate,
  onDeleteItem,
  onUpdateDate,
  onToggleList,
  onOpenInForm,
}: CanvasInlineToolbarProps) {
  const [hasTextSelection, setHasTextSelection] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dateTab, setDateTab] = useState<'from' | 'to'>('from');
  const [yearStart, setYearStart] = useState<number>(() => new Date().getFullYear() - 5);
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());
  const [monthFmt, setMonthFmt] = useState<'short' | 'numeric'>('short');

  const isDateField =
    /-(date|dates|daterange|grad)$/i.test(activeTarget.id) ||
    /\b(date|dates|period|graduation|daterange)\b/i.test(activeTarget.label);
  const isSkillOrTagField =
    activeTarget.section === 'Skills' ||
    activeTarget.id.includes('-tag') ||
    activeTarget.id.startsWith('lang-');
  const isRichTextField =
    !isDateField &&
    !isSkillOrTagField &&
    Boolean(
      activeTarget.multiline ||
        activeTarget.isHighlightBullet ||
        activeTarget.isSummary ||
        /<[a-z][\s\S]*>/i.test(activeTarget.value)
    );
  const isItemHeaderField = !isDateField && !isSkillOrTagField && !isRichTextField;

  const dateTarget = onUpdateDate && isDateField ? getCanvasItemDateTarget(activeTarget.id, resume) : null;

  // Reset popovers when switching active target & auto-open date picker on date fields
  useEffect(() => {
    setDateOpen(Boolean(isDateField));
    setSettingsOpen(false);
    setDateTab('from');
    setHasTextSelection(false);
    const yrMatch = (activeTarget.value || '').match(/\b(19|20)\d{2}\b/);
    if (yrMatch) {
      const yr = parseInt(yrMatch[0], 10);
      setSelectedYear(yr);
      setYearStart(yr - 5);
    }
  }, [activeTarget.id, isDateField, activeTarget.value]);

  // Swap toolbar into compact Rich-Text Pill whenever user highlights text inside active element
  useEffect(() => {
    const checkSelection = () => {
      const sel = window.getSelection();
      const el = activeElRef.current;
      if (!sel || !el || sel.isCollapsed || !sel.toString().trim()) {
        setHasTextSelection(false);
        return;
      }
      const anchorInEl = sel.anchorNode && el.contains(sel.anchorNode);
      setHasTextSelection(Boolean(anchorInEl));
    };
    document.addEventListener('selectionchange', checkSelection);
    return () => document.removeEventListener('selectionchange', checkSelection);
  }, [activeElRef, activeTarget.id]);

  const showRichFormat = isRichTextField;
  const showAi =
    isRichTextField &&
    Boolean(activeTarget.aiContext || activeTarget.isHighlightBullet || activeTarget.isSummary);
  const canMove =
    isItemHeaderField &&
    Boolean(moveOrDuplicateCanvasItem(activeTarget.id, resume, 'duplicate'));
  const moveBounds = canMove ? getCanvasItemMoveBounds(activeTarget.id, resume) : { canMoveUp: false, canMoveDown: false };
  const isPlaceholderBullet = Boolean(
    activeTarget.onDeleteBullet && isPlaceholderText(activeTarget.value)
  );
  const itemDelete = isPlaceholderBullet
    ? null
    : activeTarget.onDeleteBullet
    ? { label: 'Delete bullet', apply: () => activeTarget.onDeleteBullet!(resume) }
    : deleteCanvasItemById(activeTarget.id, resume);
  const canOpenSettings = Boolean(
    onSetLevelDisplayStyle ||
      onToggleSkillGrouping ||
      onToggleTagGrouping ||
      onSetEduScoreLabel ||
      onSetSkillLevel ||
      onSetFluency ||
      onAddEntry ||
      canMove ||
      itemDelete ||
      activeTarget.quickSectionStep
  );

  const handleSelectAll = () => {
    const el = activeElRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
  };

  const handlePickMonth = (mIdx: number) => {
    if (!dateTarget || !onUpdateDate) return;
    const formatted =
      monthFmt === 'numeric'
        ? `${String(mIdx + 1).padStart(2, '0')}/${selectedYear}`
        : `${MONTHS[mIdx]} ${selectedYear}`;
    if (dateTarget.isRange && dateTab === 'to') {
      const display = dateTarget.startDate ? `${dateTarget.startDate} – ${formatted}` : formatted;
      onUpdateDate(dateTarget.apply({ endDate: formatted, current: false }), true, display);
      setDateOpen(false);
    } else if (dateTarget.isRange) {
      const endLabel = dateTarget.current ? 'Present' : dateTarget.endDate;
      const display = endLabel ? `${formatted} – ${endLabel}` : formatted;
      onUpdateDate(dateTarget.apply({ startDate: formatted }), false, display);
      setDateTab('to');
    } else {
      onUpdateDate(dateTarget.apply({ startDate: formatted }), true, formatted);
      setDateOpen(false);
    }
  };

  const handlePickYearOnly = () => {
    if (!dateTarget || !onUpdateDate) return;
    const yr = String(selectedYear);
    if (dateTarget.isRange && dateTab === 'to') {
      const display = dateTarget.startDate ? `${dateTarget.startDate} – ${yr}` : yr;
      onUpdateDate(dateTarget.apply({ endDate: yr, current: false }), true, display);
      setDateOpen(false);
    } else if (dateTarget.isRange) {
      const endLabel = dateTarget.current ? 'Present' : dateTarget.endDate;
      const display = endLabel ? `${yr} – ${endLabel}` : yr;
      onUpdateDate(dateTarget.apply({ startDate: yr }), false, display);
      setDateTab('to');
    } else {
      onUpdateDate(dateTarget.apply({ startDate: yr }), true, yr);
      setDateOpen(false);
    }
  };

  const handleInsertLink = () => {
    const url = typeof window !== 'undefined' ? window.prompt('Enter URL (https://...):', 'https://') : null;
    if (url && url.trim()) {
      document.execCommand('createLink', false, url.trim());
    }
  };

  // Mode B: Compact Rich-Text Pill when text is selected (Enhancv style)
  if (hasTextSelection && showRichFormat && !dateOpen) {
    return (
      <div
        ref={toolbarRef}
        style={{
          top: `${pos.top}px`,
          left: `${pos.left}px`,
        }}
        className="fixed z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="pointer-events-auto -translate-y-full inline-flex items-center gap-0.5 rounded-full bg-card/95 backdrop-blur-md border border-border shadow-lg px-2 py-1">
          {FORMAT_COMMANDS.map(({ cmd, title, Icon }) => (
            <button
              key={cmd}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (onToggleList && (cmd === 'insertUnorderedList' || cmd === 'insertOrderedList')) {
                  onToggleList(cmd === 'insertUnorderedList' ? 'ul' : 'ol');
                } else {
                  document.execCommand(cmd);
                }
              }}
              className="p-1.5 rounded-full hover:bg-muted text-foreground cursor-pointer transition-colors"
              title={title}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          ))}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleInsertLink}
            className="p-1.5 rounded-full hover:bg-muted text-foreground cursor-pointer transition-colors"
            title="Insert link"
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => document.execCommand('removeFormat')}
            className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            title="Clear formatting"
          >
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={toolbarRef}
      style={{
        top: `${pos.top}px`,
        left: `${pos.left}px`,
        maxWidth: pos.maxWidth ? `min(${pos.maxWidth}px, calc(100vw - 2rem))` : undefined,
      }}
      className="fixed z-50 pointer-events-none max-w-[calc(100vw-2rem)] animate-in fade-in zoom-in-95 duration-150"
    >
      <div
        className={`pointer-events-auto ${
          pos.placement === 'below' ? '' : '-translate-y-full'
        } inline-flex flex-wrap items-center gap-1 rounded-full bg-card/95 backdrop-blur-md border border-border shadow-lg px-1.5 py-1`}
      >
        {isItemHeaderField && onAddEntry ? (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onAddEntry}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#10b981] hover:bg-[#059669] text-white text-[11px] font-bold cursor-pointer transition-colors"
            title="Add new entry to this section"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Entry</span>
          </button>
        ) : (
          <span className="px-2 py-0.5 rounded-full bg-secondary text-[#14805a] dark:text-[#5ad1a2] text-[10px] font-bold max-w-[125px] truncate">
            {activeTarget.label}
          </span>
        )}

        {canMove && (
          <div className="inline-flex items-center gap-0.5 pl-0.5 border-l border-border">
            {moveBounds.canMoveUp && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onMoveOrDuplicate('up')}
                className="p-1.5 rounded-full hover:bg-muted text-foreground cursor-pointer"
                title="Move entry up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            )}
            {moveBounds.canMoveDown && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onMoveOrDuplicate('down')}
                className="p-1.5 rounded-full hover:bg-muted text-foreground cursor-pointer"
                title="Move entry down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onMoveOrDuplicate('duplicate')}
              className="p-1.5 rounded-full hover:bg-muted text-foreground cursor-pointer transition-colors"
              title="Duplicate entry"
              aria-label="Duplicate entry"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {showRichFormat && (
          <div className="inline-flex items-center gap-0.5 pl-0.5 border-l border-border">
            {FORMAT_COMMANDS.map(({ cmd, title, Icon }) => (
              <button
                key={cmd}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  const el = activeElRef.current;
                  if (el) el.focus();
                  if (cmd === 'insertUnorderedList' && onToggleList) {
                    onToggleList('ul');
                  } else if (cmd === 'insertOrderedList' && onToggleList) {
                    onToggleList('ol');
                  } else {
                    document.execCommand(cmd);
                  }
                }}
                className="p-1.5 rounded-full hover:bg-muted text-foreground cursor-pointer transition-colors"
                title={title}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleSelectAll}
              className="p-1.5 rounded-full hover:bg-muted text-foreground cursor-pointer"
              title="Select all text to format"
            >
              <Type className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {dateTarget && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setSettingsOpen(false);
              setDateOpen((v) => !v);
            }}
            className={`p-1.5 rounded-full cursor-pointer transition-colors ${
              dateOpen
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#10b981]'
                : 'hover:bg-muted text-foreground'
            }`}
            title="Edit date period"
          >
            <Calendar className="w-3.5 h-3.5" />
          </button>
        )}

        {showAi && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setSettingsOpen(false);
              setDateOpen(false);
              onFetchAi(activeTarget);
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f2b632] hover:bg-[#ffc94d] text-[#0f2219] text-[10px] font-bold cursor-pointer transition-colors"
            title="AI rewrite suggestions"
          >
            <Wand2 className="w-2.5 h-2.5" />
            <span>AI</span>
          </button>
        )}

        {activeTarget.onAddBullet &&
          (activeTarget.section === 'Skills' || activeTarget.id.includes('-tag')) && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onAddBullet}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-muted hover:bg-secondary text-foreground text-[10px] font-semibold cursor-pointer"
              title={activeTarget.section === 'Skills' ? 'Add skill' : 'Add tag'}
            >
              <Plus className="w-3 h-3 text-[#14805a]" />
              <span>{activeTarget.section === 'Skills' ? 'Skill' : 'Tag'}</span>
            </button>
          )}

        {activeTarget.section === 'Skills' && onToggleSkillGrouping && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onToggleSkillGrouping}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted hover:bg-secondary text-foreground text-[10px] font-semibold cursor-pointer"
            title={
              isSkillsGrouped
                ? 'Switch Skills to Ungrouped (flat list)'
                : 'Switch Skills to Grouped (by category)'
            }
          >
            <Layers className="w-3 h-3 text-[#14805a]" />
            <span>{isSkillsGrouped ? 'Ungroup' : 'Group'}</span>
          </button>
        )}

        {onSetLevelDisplayStyle && (
          <div className="inline-flex items-center rounded-full bg-muted p-0.5 border border-border/60">
            {(['text', 'bar', 'dots'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSetLevelDisplayStyle(opt)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer transition-colors ${
                  (levelDisplayStyle || 'text') === opt
                    ? 'bg-background text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title={
                  opt === 'text'
                    ? 'Simple text display'
                    : opt === 'bar'
                    ? 'Progress bar display'
                    : '5-dot level display'
                }
              >
                {opt === 'text' ? 'Text' : opt === 'bar' ? 'Bar' : 'Dots'}
              </button>
            ))}
          </div>
        )}

        {isTagSection && onToggleTagGrouping && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onToggleTagGrouping}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted hover:bg-secondary text-foreground text-[10px] font-semibold cursor-pointer"
            title={
              isTagGrouped
                ? 'Disable grouping (show flat tags)'
                : 'Enable grouping (show group title)'
            }
          >
            <Layers className="w-3 h-3 text-[#14805a]" />
            <span>{isTagGrouped ? 'Ungroup' : 'Group'}</span>
          </button>
        )}

        {activeTarget.id.startsWith('lang-') && onSetFluency && (
          <select
            aria-label="Language fluency level"
            value={currentFluency || ''}
            onChange={(e) => onSetFluency(e.target.value)}
            className="px-2 py-0.5 rounded-full bg-muted hover:bg-secondary text-foreground text-[10px] font-semibold border border-border/60 cursor-pointer focus:outline-none"
            title="Select fluency level"
          >
            <option value="" disabled>
              Fluency...
            </option>
            {FLUENCY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        )}

        {/^skill-\d+-item-\d+$/.test(activeTarget.id) && onSetSkillLevel && (
          <select
            aria-label="Skill level"
            value={currentSkillLevel || ''}
            onChange={(e) => onSetSkillLevel(e.target.value)}
            className="px-2 py-0.5 rounded-full bg-muted hover:bg-secondary text-foreground text-[10px] font-semibold border border-border/60 cursor-pointer focus:outline-none"
            title="Select skill level"
          >
            <option value="">No level</option>
            {SKILL_LEVEL_OPTIONS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        )}

        {/^edu-\d+-gpa$/.test(activeTarget.id) && onSetEduScoreLabel && (
          <select
            aria-label="Education score type"
            value={eduScoreLabel || 'GPA'}
            onChange={(e) => onSetEduScoreLabel(e.target.value as EducationScoreLabel)}
            className="px-2 py-0.5 rounded-full bg-muted hover:bg-secondary text-foreground text-[10px] font-semibold border border-border/60 cursor-pointer focus:outline-none"
            title="Choose GPA, CGPA, Percentage, Grade, Score, or no label"
          >
            {EDUCATION_SCORE_LABEL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {!isDateField && !isRichTextField && itemDelete && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onDeleteItem(itemDelete.apply)}
            className="p-1.5 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/40 text-foreground hover:text-rose-600 cursor-pointer"
            title={itemDelete.label}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        {canOpenSettings && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onCloseAi();
              setDateOpen(false);
              setSettingsOpen((o) => !o);
            }}
            className={`p-1.5 rounded-full cursor-pointer transition-colors ${
              settingsOpen
                ? 'bg-[#10b981] text-white'
                : 'text-foreground hover:bg-muted'
            }`}
            title="Section settings"
            aria-expanded={settingsOpen}
            aria-label="Section settings"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onCommitAndClose}
          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#10b981] hover:bg-[#059669] text-white text-[10px] font-semibold cursor-pointer"
        >
          <Check className="w-3 h-3" />
          <span>Done</span>
        </button>
      </div>

      {dateOpen && dateTarget && (
        <CanvasDatePopover
          dateTarget={dateTarget}
          dateTab={dateTab}
          yearStart={yearStart}
          selectedYear={selectedYear}
          monthFmt={monthFmt}
          onTabChange={setDateTab}
          onShiftYears={(delta) => setYearStart((y) => y + delta)}
          onSelectYear={setSelectedYear}
          onPickMonth={handlePickMonth}
          onPickYearOnly={handlePickYearOnly}
          onToggleMonthFmt={setMonthFmt}
          onTogglePresent={() => {
            const nextCurr = !dateTarget.current;
            const nextEnd = nextCurr ? 'Present' : '';
            const display = dateTarget.startDate
              ? nextEnd
                ? `${dateTarget.startDate} – ${nextEnd}`
                : dateTarget.startDate
              : nextEnd;
            onUpdateDate?.(dateTarget.apply({ current: nextCurr, endDate: nextEnd }), true, display);
            setDateOpen(false);
          }}
        />
      )}

      {settingsOpen && (
        <CanvasSettingsPopover
          sectionName={activeTarget.section}
          targetId={activeTarget.id}
          levelDisplayStyle={levelDisplayStyle}
          onSetLevelDisplayStyle={onSetLevelDisplayStyle}
          isSkillsGrouped={isSkillsGrouped}
          onToggleSkillGrouping={onToggleSkillGrouping}
          isTagSection={isTagSection}
          isTagGrouped={isTagGrouped}
          onToggleTagGrouping={onToggleTagGrouping}
          currentSkillLevel={currentSkillLevel}
          onSetSkillLevel={onSetSkillLevel}
          currentFluency={currentFluency}
          onSetFluency={onSetFluency}
          eduScoreLabel={eduScoreLabel}
          onSetEduScoreLabel={onSetEduScoreLabel}
          onAddEntry={onAddEntry}
          canMove={canMove}
          moveBounds={moveBounds}
          onMoveOrDuplicate={onMoveOrDuplicate}
          itemDelete={itemDelete}
          onDeleteItem={onDeleteItem}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {aiOpen && (
        <CanvasAiPopover
          activeTarget={activeTarget}
          aiLoading={aiLoading}
          aiTone={aiTone}
          aiSuggestions={aiSuggestions}
          onFetchAi={onFetchAi}
          onApplyAi={onApplyAi}
          onClose={onCloseAi}
        />
      )}
    </div>
  );
}
