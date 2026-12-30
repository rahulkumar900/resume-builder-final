'use client';

import React, { useState } from 'react';
import { LanguageItem, LevelDisplayStyle } from '@/types/resume';
import { SectionComponentProps } from '@/types/builder';
import { Plus, Trash2, ChevronDown, ChevronUp, Languages, Pencil, GripVertical } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MobileFullscreenItemModal } from '@/components/builder/MobileFullscreenItemModal';
import { SortableList } from '@/components/ui/sortable-list';

interface LanguagesSectionProps extends SectionComponentProps<LanguageItem[]> {
  levelStyle?: LevelDisplayStyle;
  onChangeLevelStyle?: (style: LevelDisplayStyle) => void;
}

export const LanguagesSection: React.FC<LanguagesSectionProps> = ({
  data = [],
  onChange,
  hideHeader = false,
  levelStyle,
  onChangeLevelStyle,
}) => {
  const [expandedDesktopIds, setExpandedDesktopIds] = useState<Set<string>>(new Set());
  const [mobileEditingId, setMobileEditingId] = useState<string | null>(null);

  const handleItemClick = (id: string) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileEditingId(id);
    } else {
      setExpandedDesktopIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        return next;
      });
    }
  };

  const addLanguage = () => {
    const newLang: LanguageItem = {
      id: `lang-${Date.now()}`,
      language: '',
      proficiency: 'Native',
    };
    onChange([...data, newLang]);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileEditingId(newLang.id);
    } else {
      setExpandedDesktopIds((prev) => new Set(prev).add(newLang.id));
    }
  };

  const updateLanguage = (index: number, updated: Partial<LanguageItem>) => {
    const next = [...data];
    next[index] = { ...next[index], ...updated };
    onChange(next);
  };

  const removeLanguage = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const mobileEditingIndex = data.findIndex((item) => item.id === mobileEditingId);
  const mobileEditingItem = mobileEditingIndex !== -1 ? data[mobileEditingIndex] : null;

  const renderLanguageForm = (l: LanguageItem, idx: number) => (
    <div className="space-y-4 sm:space-y-4.5 pt-1">
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Language</label>
        <Input
          type="text"
          value={l.language}
          placeholder="e.g. English, Spanish, German"
          onChange={(e) => updateLanguage(idx, { language: e.target.value })}
          className="h-10 text-sm font-semibold"
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Proficiency Level</label>
        <select
          value={l.proficiency}
          onChange={(e) => updateLanguage(idx, { proficiency: e.target.value })}
          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground font-medium shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="Native">Native / Bilingual</option>
          <option value="Fluent">Fluent</option>
          <option value="Professional Working">Professional Working</option>
          <option value="Limited Working">Limited Working</option>
          <option value="Elementary">Elementary</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {!hideHeader && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-foreground tracking-tight">Languages</h2>
            <p className="text-sm text-slate-500 dark:text-muted-foreground mt-1">Spoken and written language competencies</p>
          </div>
          {onChangeLevelStyle && (
            <div className="inline-flex rounded-full bg-muted p-0.5 border border-border/60">
              {(['text', 'bar', 'dots'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChangeLevelStyle(opt)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    (levelStyle || 'text') === opt
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {opt === 'text' ? 'Simple Text' : opt === 'bar' ? 'Progress Bar' : '5 Dots'}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {data.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-border bg-slate-50/70 dark:bg-card/40 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-200/60 dark:border-emerald-800">
            <Languages className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-base font-bold text-slate-900 dark:text-foreground">
              No languages added yet
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground">
              Add native, fluent, or conversational languages you speak or write.
            </p>
          </div>
          <div className="pt-2">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={addLanguage}
              className="gap-1.5 font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Language</span>
            </Button>
          </div>
        </div>
      )}

      <SortableList
        items={data}
        onReorder={onChange}
        renderItem={(l, idx, { dragHandleProps, isDragging, setNodeRef, style }) => {
          const isExpandedDesktop = expandedDesktopIds.has(l.id);

          return (
            <div
              key={l.id}
              ref={setNodeRef}
              style={style}
              className={`rounded-2xl border border-slate-200 dark:border-border bg-white dark:bg-card overflow-hidden shadow-xs hover:border-slate-300 dark:hover:border-border transition-colors ${
                isDragging ? 'shadow-lg ring-2 ring-emerald-500/50 opacity-90' : ''
              }`}
            >
              {/* Header */}
              <div
                onClick={() => handleItemClick(l.id)}
                className="flex items-center justify-between p-4 sm:p-5 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-muted/40 transition-colors select-none"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
                  {/* Drag Grip Handle */}
                  <div
                    {...dragHandleProps}
                    onClick={(e) => e.stopPropagation()}
                    className="cursor-grab active:cursor-grabbing p-1.5 -ml-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-muted rounded-md shrink-0 transition-colors"
                    title="Drag to reorder"
                    aria-label="Drag to reorder language"
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>

                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 border border-emerald-200/60 dark:border-emerald-800">
                    #{idx + 1}
                  </div>
                  <div className="truncate">
                    <span className="font-bold text-sm text-slate-900 dark:text-foreground block truncate">
                      {l.language || 'Untitled Language'}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-muted-foreground block truncate">
                      {l.proficiency || 'Proficiency level not set'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {/* Mobile-only prominent Edit Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileEditingId(l.id);
                    }}
                    className="lg:hidden min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-emerald-100 transition-colors mr-1"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLanguage(idx)}
                    className="h-8 w-8 hover:text-rose-600"
                    title="Delete language"
                    aria-label="Delete language"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  {/* Desktop-only accordion expand chevron */}
                  <button
                    type="button"
                    onClick={() => handleItemClick(l.id)}
                    className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-muted dark:hover:text-slate-200 ml-1 cursor-pointer transition-colors"
                    title={isExpandedDesktop ? 'Collapse item' : 'Expand item'}
                    aria-label={isExpandedDesktop ? 'Collapse language' : 'Expand language'}
                  >
                    {isExpandedDesktop ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Desktop-only inline expanded form */}
              {isExpandedDesktop && (
                <div className="hidden lg:block p-4 sm:p-6 pt-0 space-y-4 border-t border-slate-100 dark:border-border/60 mt-1">
                  {renderLanguageForm(l, idx)}
                </div>
              )}
            </div>
          );
        }}
      />

      {data.length > 0 && (
        <button
          type="button"
          onClick={addLanguage}
          className="w-full py-3 px-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-border hover:border-emerald-600/60 dark:hover:border-emerald-500/60 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-2xs group cursor-pointer"
        >
          <Plus className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
          <span>Add Another Language</span>
        </button>
      )}

      {/* Mobile-only Full-screen Form Modal */}
      {mobileEditingItem && (
        <MobileFullscreenItemModal
          isOpen={Boolean(mobileEditingItem)}
          onClose={() => setMobileEditingId(null)}
          title={mobileEditingItem.language || 'Language Details'}
          subtitle={mobileEditingItem.proficiency || 'Languages'}
          onDelete={() => {
            if (confirm('Are you sure you want to delete this language?')) {
              removeLanguage(mobileEditingIndex);
              setMobileEditingId(null);
            }
          }}
          deleteLabel="Delete Language"
        >
          {renderLanguageForm(mobileEditingItem, mobileEditingIndex)}
        </MobileFullscreenItemModal>
      )}
    </div>
  );
};
