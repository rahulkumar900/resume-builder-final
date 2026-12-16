'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Plus,
  X,
  Trash2,
  Settings,
  Check,
  Loader2,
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
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { ResumeData } from '@/types/resume';
import { AiTone } from '@/lib/ai/types';
import { CanvasEditTarget } from './types';
import {
  deleteCanvasItemById,
  getCanvasItemDateTarget,
  getCanvasItemMoveBounds,
  moveOrDuplicateCanvasItem,
} from './itemMutations';
import { isPlaceholderText } from './placeholders';

const FORMAT_COMMANDS = [
  { cmd: 'bold', title: 'Bold (Ctrl+B)', Icon: Bold },
  { cmd: 'underline', title: 'Underline (Ctrl+U)', Icon: Underline },
  { cmd: 'italic', title: 'Italic (Ctrl+I)', Icon: Italic },
  { cmd: 'insertUnorderedList', title: 'Bullet list', Icon: List },
  { cmd: 'insertOrderedList', title: 'Numbered list', Icon: ListOrdered },
] as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

const FLUENCY_LEVELS = [
  'Native',
  'Fluent',
  'Proficient',
  'Intermediate',
  'Basic',
] as const;

const SKILL_LEVEL_OPTIONS = [
  'Beginner',
  'Elementary',
  'Intermediate',
  'Advanced',
  'Expert',
] as const;

interface CanvasInlineToolbarProps {
  activeTarget: CanvasEditTarget;
  pos: { top: number; left: number; maxWidth?: number };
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
  onMoveOrDuplicate: (action: 'up' | 'down' | 'duplicate') => void;
  onDeleteItem: (apply: () => Partial<ResumeData>) => void;
  onUpdateDate?: (patch: Partial<ResumeData>) => void;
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
  onMoveOrDuplicate,
  onDeleteItem,
  onUpdateDate,
  onToggleList,
  onOpenInForm,
}: CanvasInlineToolbarProps) {
  const [hasTextSelection, setHasTextSelection] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [dateTab, setDateTab] = useState<'from' | 'to'>('from');
  const [yearStart, setYearStart] = useState<number>(() => new Date().getFullYear() - 5);
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());
  const [monthFmt, setMonthFmt] = useState<'short' | 'numeric'>('short');

  // Reset popovers when switching active target
  useEffect(() => {
    setDateOpen(false);
    setDateTab('from');
    setHasTextSelection(false);
  }, [activeTarget.id]);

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

  const showRichFormat = activeTarget.multiline || /<[a-z][\s\S]*>/i.test(activeTarget.value);
  const showAi = Boolean(activeTarget.aiContext || activeTarget.isHighlightBullet || activeTarget.isSummary);
  const canMove = Boolean(moveOrDuplicateCanvasItem(activeTarget.id, resume, 'duplicate'));
  const moveBounds = canMove ? getCanvasItemMoveBounds(activeTarget.id, resume) : { canMoveUp: false, canMoveDown: false };
  const dateTarget = onUpdateDate ? getCanvasItemDateTarget(activeTarget.id, resume) : null;
  const isPlaceholderBullet = Boolean(
    activeTarget.onDeleteBullet && isPlaceholderText(activeTarget.value)
  );
  const itemDelete = isPlaceholderBullet
    ? null
    : activeTarget.onDeleteBullet
    ? { label: 'Delete bullet', apply: () => activeTarget.onDeleteBullet!(resume) }
    : deleteCanvasItemById(activeTarget.id, resume);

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
      onUpdateDate(dateTarget.apply({ endDate: formatted, current: false }));
      setDateOpen(false);
    } else {
      onUpdateDate(dateTarget.apply({ startDate: formatted }));
      if (dateTarget.isRange) {
        setDateTab('to');
      } else {
        setDateOpen(false);
      }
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
      <div className="pointer-events-auto -translate-y-full inline-flex flex-wrap items-center gap-1 rounded-full bg-card/95 backdrop-blur-md border border-border shadow-lg px-1.5 py-1">
        {onAddEntry ? (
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

        {canMove && (moveBounds.canMoveUp || moveBounds.canMoveDown) && (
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
          </div>
        )}

        {showRichFormat && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleSelectAll}
            className="p-1.5 rounded-full hover:bg-muted text-foreground cursor-pointer"
            title="Select all text to format"
          >
            <Type className="w-3.5 h-3.5" />
          </button>
        )}

        {dateTarget && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setDateOpen((v) => !v)}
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
            onClick={() => onFetchAi(activeTarget)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f2b632] hover:bg-[#ffc94d] text-[#0f2219] text-[10px] font-bold cursor-pointer transition-colors"
            title="AI rewrite suggestions"
          >
            <Wand2 className="w-2.5 h-2.5" />
            <span>AI</span>
          </button>
        )}

        {activeTarget.onAddBullet && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onAddBullet}
            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-muted hover:bg-secondary text-foreground text-[10px] font-semibold cursor-pointer"
            title={
              activeTarget.section === 'Skills'
                ? 'Add skill'
                : activeTarget.id.includes('-tag')
                ? 'Add tag'
                : 'Add bullet'
            }
          >
            <Plus className="w-3 h-3 text-[#14805a]" />
            <span>
              {activeTarget.section === 'Skills'
                ? 'Skill'
                : activeTarget.id.includes('-tag')
                ? 'Tag'
                : 'Bullet'}
            </span>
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

        {itemDelete && (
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

        {activeTarget.quickSectionStep && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onOpenInForm(activeTarget.quickSectionStep!)}
            className="p-1.5 rounded-full text-foreground hover:bg-muted cursor-pointer"
            title="Section settings"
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

      {/* Enhancv-style From / To Date Picker Popover */}
      {dateOpen && dateTarget && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="pointer-events-auto mt-1.5 w-[268px] rounded-xl bg-card border border-border shadow-xl overflow-hidden text-xs"
        >
          {dateTarget.isRange && (
            <div className="grid grid-cols-2 border-b border-border text-center font-semibold">
              <button
                type="button"
                onClick={() => setDateTab('from')}
                className={`py-2 cursor-pointer transition-colors ${
                  dateTab === 'from'
                    ? 'bg-card text-[#10b981] border-b-2 border-[#10b981]'
                    : 'bg-muted/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                From
              </button>
              <button
                type="button"
                onClick={() => setDateTab('to')}
                className={`py-2 cursor-pointer transition-colors ${
                  dateTab === 'to'
                    ? 'bg-card text-[#10b981] border-b-2 border-[#10b981]'
                    : 'bg-muted/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                To
              </button>
            </div>
          )}

          <div className="p-2.5 space-y-2.5">
            {dateTarget.isRange && dateTab === 'to' && (
              <button
                type="button"
                onClick={() => {
                  onUpdateDate?.(dateTarget.apply({ current: !dateTarget.current, endDate: !dateTarget.current ? 'Present' : '' }));
                  setDateOpen(false);
                }}
                className={`w-full py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  dateTarget.current
                    ? 'border-[#10b981] bg-emerald-50 dark:bg-emerald-950/50 text-[#10b981]'
                    : 'border-border hover:bg-muted text-foreground'
                }`}
              >
                {dateTarget.current ? '✓ Currently here (Present)' : 'Set as Present / Ongoing'}
              </button>
            )}

            <div className="flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => setYearStart((y) => y - 11)}
                className="p-1 rounded hover:bg-muted text-muted-foreground cursor-pointer"
                title="Previous years"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-semibold text-muted-foreground">
                {yearStart} &ndash; {yearStart + 10}
              </span>
              <button
                type="button"
                onClick={() => setYearStart((y) => y + 11)}
                className="p-1 rounded hover:bg-muted text-muted-foreground cursor-pointer"
                title="Next years"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1 border-b border-border pb-2">
              {Array.from({ length: 11 }, (_, i) => yearStart + i).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                    selectedYear === yr
                      ? 'bg-[#10b981] text-white font-bold'
                      : 'hover:bg-muted text-foreground'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-1">
              {MONTHS.map((m, mIdx) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handlePickMonth(mIdx)}
                  className="py-1.5 rounded hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-[#10b981] text-[11px] font-medium text-foreground cursor-pointer transition-colors"
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border text-[10px]">
              <span className="text-muted-foreground">Month format:</span>
              <div className="inline-flex rounded-full bg-muted p-0.5">
                <button
                  type="button"
                  onClick={() => setMonthFmt('short')}
                  className={`px-2 py-0.5 rounded-full cursor-pointer ${
                    monthFmt === 'short' ? 'bg-card text-foreground font-semibold shadow-2xs' : 'text-muted-foreground'
                  }`}
                >
                  Jan {selectedYear}
                </button>
                <button
                  type="button"
                  onClick={() => setMonthFmt('numeric')}
                  className={`px-2 py-0.5 rounded-full cursor-pointer ${
                    monthFmt === 'numeric' ? 'bg-card text-[#10b981] font-semibold shadow-2xs' : 'text-muted-foreground'
                  }`}
                >
                  01/{selectedYear}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {aiOpen && (
        <div className="pointer-events-auto mt-1.5 w-[310px] max-w-[calc(100vw-2rem)] rounded-xl bg-card border border-border shadow-xl p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#14805a] dark:text-[#5ad1a2]">
              <Sparkles className="w-3 h-3" />
              <span>AI Rewrite</span>
            </span>
            <div className="inline-flex items-center gap-0.5 bg-muted rounded-full p-0.5">
              {(['metrics', 'leadership', 'concise'] as AiTone[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onFetchAi(activeTarget, t)}
                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold capitalize cursor-pointer transition-colors ${
                    aiTone === t
                      ? 'bg-[#0f2219] dark:bg-[#e9f2ed] text-[#f3f6f4] dark:text-[#0f2219]'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onCloseAi}
              className="p-0.5 rounded-full hover:bg-muted text-muted-foreground cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {aiLoading ? (
            <div className="flex items-center gap-2 py-3 justify-center text-[11px] text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#14805a]" />
              <span>Generating rewrites...</span>
            </div>
          ) : (
            <div className="space-y-1 max-h-48 overflow-y-auto pr-0.5">
              {aiSuggestions.slice(0, 3).map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onApplyAi(s)}
                  className="w-full text-left p-2 rounded-lg border border-border bg-muted/40 hover:bg-secondary/70 hover:border-[#14805a]/40 text-[11px] text-foreground leading-snug transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
