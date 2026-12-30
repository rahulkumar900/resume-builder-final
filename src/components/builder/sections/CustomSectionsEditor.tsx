'use client';

import React, { useState } from 'react';
import {
  CustomSection,
  CustomSectionItem,
  CustomSectionType,
  ResumeData,
} from '@/types/resume';
import { normalizeCustomSectionType } from '@/lib/templates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { CanvasSectionPreview } from '@/components/builder/canvas/CanvasSectionPreview';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Copy,
  ArrowUp,
  ArrowDown,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Award,
  BookOpen,
  Tag,
  Sliders,
  TrendingUp,
  AlignLeft,
  Users,
  Sparkles,
  X,
} from 'lucide-react';

interface CustomSectionsEditorProps {
  resume: ResumeData;
  onChange: (updated: Partial<ResumeData>) => void;
  hideHeader?: boolean;
}

const CUSTOM_TYPE_OPTIONS: Array<{
  type: CustomSectionType;
  label: string;
  badge?: string;
  icon: React.ElementType;
  defaultTitle: string;
  hint: string;
}> = [
  {
    type: 'custom_metrics',
    label: 'Key Metrics',
    badge: 'Unique',
    icon: TrendingUp,
    defaultTitle: 'Key Metrics & Impact',
    hint: 'KPI stats, percentage gains & context',
  },
  {
    type: 'custom_timeline',
    label: 'Custom Timeline',
    icon: Briefcase,
    defaultTitle: 'Leadership & Advisory',
    hint: 'Dated roles, organizations & highlights',
  },
  {
    type: 'custom_tags',
    label: 'Custom Tag List',
    icon: Tag,
    defaultTitle: 'Technical Toolsets & Domains',
    hint: 'Comma-separated keyword & tool groups',
  },
  {
    type: 'custom_levels',
    label: 'Custom Levels',
    icon: Sliders,
    defaultTitle: 'Core Proficiencies & Levels',
    hint: 'Skills with 5-tier proficiency bars',
  },
  {
    type: 'custom_statement',
    label: 'Custom Statement',
    icon: AlignLeft,
    defaultTitle: 'Executive Statement',
    hint: 'Freeform narrative or philosophy block',
  },
  {
    type: 'custom_contacts',
    label: 'Custom Contacts',
    icon: Users,
    defaultTitle: 'Contacts & Mentors',
    hint: 'Names, roles, email & phone details',
  },
  {
    type: 'custom_showcase',
    label: 'Custom Showcase',
    icon: FolderGit2,
    defaultTitle: 'Side Projects & Ventures',
    hint: 'Project titles, links & deliverables',
  },
  {
    type: 'custom_academic',
    label: 'Custom Academic',
    icon: GraduationCap,
    defaultTitle: 'Extended Coursework',
    hint: 'Degrees, institutions, GPA & dates',
  },
  {
    type: 'custom_awards',
    label: 'Custom Accreditations',
    icon: Award,
    defaultTitle: 'Accreditations & Honors',
    hint: 'Awards, issuers & credential IDs',
  },
  {
    type: 'custom_publication',
    label: 'Custom Publications',
    icon: BookOpen,
    defaultTitle: 'Papers & Articles',
    hint: 'Publications, venues, DOIs & summaries',
  },
];

const LEVEL_OPTIONS = ['Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'] as const;

function getLevelPercent(level?: string): number {
  switch (level) {
    case 'Expert':
      return 95;
    case 'Advanced':
      return 82;
    case 'Intermediate':
      return 65;
    case 'Elementary':
      return 45;
    case 'Beginner':
      return 30;
    default:
      return 65;
  }
}

function createEmptyItem(): CustomSectionItem {
  return {
    id: `citem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    subtitle: '',
    date: '',
    location: '',
    description: '',
    highlights: [''],
    link: '',
    issuer: '',
    score: '',
    items: [],
    email: '',
    phone: '',
    level: 'Intermediate',
  };
}

export const CustomSectionsEditor: React.FC<CustomSectionsEditorProps> = ({
  resume,
  onChange,
  hideHeader = false,
}) => {
  const customSections = resume.customSections || [];
  const accentColor = resume.themeColor || '#14805a';
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [pickerOpen, setPickerOpen] = useState(false);

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllCollapsed = (collapsed: boolean) => {
    const next: Record<string, boolean> = {};
    customSections.forEach((s) => {
      next[s.id] = collapsed;
    });
    setCollapsedIds(next);
  };

  const addSection = (chosenType: CustomSectionType) => {
    const opt = CUSTOM_TYPE_OPTIONS.find((o) => o.type === chosenType) || CUSTOM_TYPE_OPTIONS[0];
    const newSec: CustomSection = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: opt.defaultTitle,
      type: chosenType,
      content: '',
      items: [createEmptyItem()],
    };
    onChange({ customSections: [...customSections, newSec] });
    setCollapsedIds((prev) => ({ ...prev, [newSec.id]: false }));
    setPickerOpen(false);
  };

  const updateSection = (sIdx: number, patch: Partial<CustomSection>) => {
    const next = [...customSections];
    next[sIdx] = { ...next[sIdx], ...patch };
    onChange({ customSections: next });
  };

  const removeSection = (sIdx: number) => {
    onChange({ customSections: customSections.filter((_, i) => i !== sIdx) });
  };

  const duplicateSection = (sIdx: number) => {
    const src = customSections[sIdx];
    const clone: CustomSection = {
      ...src,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${src.title || 'Custom Section'} (Copy)`,
      items: (src.items || []).map((it, idx) => ({
        ...it,
        id: `citem-${Date.now()}-${idx}`,
      })),
    };
    const next = [...customSections];
    next.splice(sIdx + 1, 0, clone);
    onChange({ customSections: next });
    setCollapsedIds((prev) => ({ ...prev, [clone.id]: false }));
  };

  const moveSection = (sIdx: number, dir: -1 | 1) => {
    const target = sIdx + dir;
    if (target < 0 || target >= customSections.length) return;
    const next = [...customSections];
    const [moved] = next.splice(sIdx, 1);
    next.splice(target, 0, moved);
    onChange({ customSections: next });
  };

  const updateItem = (sIdx: number, iIdx: number, patch: Partial<CustomSectionItem>) => {
    const sec = customSections[sIdx];
    const items = [...(sec.items || [])];
    items[iIdx] = { ...items[iIdx], ...patch };
    updateSection(sIdx, { items });
  };

  const addItem = (sIdx: number) => {
    const sec = customSections[sIdx];
    updateSection(sIdx, { items: [...(sec.items || []), createEmptyItem()] });
  };

  const removeItem = (sIdx: number, iIdx: number) => {
    const sec = customSections[sIdx];
    updateSection(sIdx, { items: (sec.items || []).filter((_, i) => i !== iIdx) });
  };

  const moveItem = (sIdx: number, iIdx: number, dir: -1 | 1) => {
    const sec = customSections[sIdx];
    const items = [...(sec.items || [])];
    const target = iIdx + dir;
    if (target < 0 || target >= items.length) return;
    const [moved] = items.splice(iIdx, 1);
    items.splice(target, 0, moved);
    updateSection(sIdx, { items });
  };

  return (
    <div className="space-y-5">
      {!hideHeader && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-foreground">Custom Sections</h2>
            <p className="text-xs text-slate-500 dark:text-muted-foreground mt-0.5">
              Add extra titled blocks with live layout previews.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {customSections.length > 1 && (
              <div className="inline-flex rounded-lg border border-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => setAllCollapsed(false)}
                  className="px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={() => setAllCollapsed(true)}
                  className="px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted border-l border-border cursor-pointer"
                >
                  Collapse All
                </button>
              </div>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => setPickerOpen(true)}
              className="gap-1.5 text-xs font-semibold h-8"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Section</span>
            </Button>
          </div>
        </div>
      )}

      {customSections.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-border bg-muted/20 p-6 space-y-4">
          <div className="text-center space-y-1">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-foreground">Pick a Custom Layout</h3>
            <p className="text-xs text-muted-foreground">
              Click any preview card below to add it to your resume.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CUSTOM_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.type}
                type="button"
                onClick={() => addSection(opt.type)}
                className="relative text-left rounded-xl p-1.5 border border-border bg-background/70 hover:border-primary/60 hover:shadow-sm transition-all cursor-pointer group"
              >
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                  {opt.badge && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-primary/15 text-primary">
                      {opt.badge}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Plus className="w-2.5 h-2.5" />
                    <span>Add</span>
                  </span>
                </div>
                <CanvasSectionPreview
                  customType={opt.type}
                  label={opt.label}
                  accentColor={accentColor}
                />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {customSections.map((sec, sIdx) => {
            const normType = normalizeCustomSectionType(sec.type);
            const activeOpt =
              CUSTOM_TYPE_OPTIONS.find((o) => normalizeCustomSectionType(o.type) === normType) ||
              CUSTOM_TYPE_OPTIONS[0];
            const Icon = activeOpt.icon;
            const isCollapsed = Boolean(collapsedIds[sec.id]);
            const itemCount =
              normType === 'statement'
                ? sec.content?.trim()
                  ? 1
                  : 0
                : (sec.items || []).length;

            return (
              <div
                key={sec.id}
                className="bg-white dark:bg-card rounded-2xl border border-slate-200 dark:border-border shadow-xs overflow-hidden"
              >
                {/* Compact Header Bar */}
                <div className="px-4 py-2.5 bg-slate-50/70 dark:bg-muted/30 border-b border-slate-100 dark:border-border space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <Input
                        value={sec.title}
                        onChange={(e) => updateSection(sIdx, { title: e.target.value })}
                        placeholder="Section Title"
                        className="h-8 flex-1 min-w-0 font-bold text-sm bg-transparent border-transparent hover:border-border focus:border-primary focus:bg-background px-2"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-muted-foreground">
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={() => toggleCollapse(sec.id)}
                        title={isCollapsed ? 'Expand section' : 'Collapse section'}
                      >
                        {isCollapsed ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronUp className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pl-9">
                    <select
                      aria-label="Change section layout"
                      value={activeOpt.type}
                      onChange={(e) => updateSection(sIdx, { type: e.target.value as CustomSectionType })}
                      className="h-7 text-[11px] font-medium rounded-md border border-border bg-background px-2 text-foreground cursor-pointer"
                    >
                      {CUSTOM_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.type} value={opt.type}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        disabled={sIdx === 0}
                        onClick={() => moveSection(sIdx, -1)}
                        title="Move section up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        disabled={sIdx === customSections.length - 1}
                        onClick={() => moveSection(sIdx, 1)}
                        title="Move section down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={() => duplicateSection(sIdx)}
                        title="Duplicate section"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-rose-600"
                        onClick={() => removeSection(sIdx)}
                        title="Remove section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Collapsible Body */}
                {!isCollapsed && (
                  <div className="p-4 space-y-3">
                    {normType === 'levels' && (
                      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-muted/30 border border-border/60">
                        <span className="text-xs font-semibold text-foreground">Level Display Style</span>
                        <div className="inline-flex rounded-full bg-muted p-0.5 border border-border/60">
                          {(['text', 'bar', 'dots'] as const).map((styleOpt) => (
                            <button
                              key={styleOpt}
                              type="button"
                              onClick={() => updateSection(sIdx, { levelStyle: styleOpt })}
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                                (sec.levelStyle || 'text') === styleOpt
                                  ? 'bg-background text-foreground shadow-xs'
                                  : 'text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {styleOpt === 'text' ? 'Simple Text' : styleOpt === 'bar' ? 'Progress Bar' : '5 Dots'}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {normType === 'statement' ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-muted-foreground">
                            Narrative Content
                          </label>
                          <span className="text-[10px] text-muted-foreground">
                            {(sec.content || sec.items?.[0]?.description || '').replace(/<[^>]*>/g, '').trim().length} chars
                          </span>
                        </div>
                        <RichTextEditor
                          value={sec.content || sec.items?.[0]?.description || ''}
                          onChange={(html) => updateSection(sIdx, { content: html })}
                          placeholder="Write your custom statement, philosophy, or notes..."
                          minHeight="120px"
                          sectionName={sec.title || 'Custom Statement'}
                        />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {(sec.items || []).map((item, iIdx) => (
                          <div
                            key={item.id || iIdx}
                            className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-muted/30 border border-slate-200/70 dark:border-border space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-muted-foreground">
                                Entry #{iIdx + 1}
                              </span>
                              <div className="flex items-center gap-0.5">
                                {(sec.items || []).length > 1 && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={iIdx === 0}
                                      onClick={() => moveItem(sIdx, iIdx, -1)}
                                      className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                                      title="Move entry up"
                                    >
                                      <ArrowUp className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={iIdx === (sec.items || []).length - 1}
                                      onClick={() => moveItem(sIdx, iIdx, 1)}
                                      className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                                      title="Move entry down"
                                    >
                                      <ArrowDown className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeItem(sIdx, iIdx)}
                                      className="p-1 text-muted-foreground hover:text-rose-600 cursor-pointer"
                                      title="Delete entry"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>

                            {normType === 'metrics' && (
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <Input
                                  value={item.title || ''}
                                  onChange={(e) => updateItem(sIdx, iIdx, { title: e.target.value })}
                                  placeholder="Value (e.g. 24%, $1.2M)"
                                  className="text-xs font-bold"
                                />
                                <Input
                                  value={item.subtitle || ''}
                                  onChange={(e) => updateItem(sIdx, iIdx, { subtitle: e.target.value })}
                                  placeholder="Label (e.g. Activation lift)"
                                  className="text-xs"
                                />
                                <Input
                                  value={item.description || ''}
                                  onChange={(e) => updateItem(sIdx, iIdx, { description: e.target.value })}
                                  placeholder="Context (optional)"
                                  className="text-xs"
                                />
                              </div>
                            )}

                            {normType === 'tags' && (
                              <div className="space-y-2">
                                <Input
                                  value={item.title || ''}
                                  onChange={(e) => updateItem(sIdx, iIdx, { title: e.target.value })}
                                  placeholder="Group name (optional, e.g. Cloud & DevOps)"
                                  className="text-xs font-semibold"
                                />
                                <Input
                                  value={item.description || (item.items || []).join(', ')}
                                  onChange={(e) => {
                                    const raw = e.target.value;
                                    updateItem(sIdx, iIdx, {
                                      description: raw,
                                      items: raw
                                        .split(',')
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    });
                                  }}
                                  placeholder="Comma-separated tags (e.g. Docker, Kubernetes, AWS)"
                                  className="text-xs"
                                />
                                {(item.description || (item.items || []).join(', '))
                                  .split(',')
                                  .map((t) => t.trim())
                                  .filter(Boolean).length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                                    {(item.description || (item.items || []).join(', '))
                                      .split(',')
                                      .map((t) => t.trim())
                                      .filter(Boolean)
                                      .map((tag, ti) => (
                                        <span
                                          key={ti}
                                          className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-primary/10 text-primary"
                                        >
                                          {tag}
                                        </span>
                                      ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {normType === 'levels' && (
                              <div className="space-y-2">
                                <div className="grid grid-cols-1 sm:grid-cols-[1fr_150px] gap-2">
                                  <Input
                                    value={item.title || ''}
                                    onChange={(e) => updateItem(sIdx, iIdx, { title: e.target.value })}
                                    placeholder="Skill or Language (e.g. Leadership)"
                                    className="text-xs font-semibold"
                                  />
                                  <select
                                    value={item.level || 'Intermediate'}
                                    onChange={(e) =>
                                      updateItem(sIdx, iIdx, { level: e.target.value, subtitle: e.target.value })
                                    }
                                    className="h-9 text-xs rounded-md border border-border bg-background px-2.5 cursor-pointer"
                                  >
                                    {LEVEL_OPTIONS.map((lvl) => (
                                      <option key={lvl} value={lvl}>
                                        {lvl}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-muted overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all"
                                    style={{
                                      width: `${getLevelPercent(item.level)}%`,
                                      backgroundColor: accentColor,
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            {normType === 'contacts' && (
                              <div className="space-y-2">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <Input
                                    value={item.title || ''}
                                    onChange={(e) => updateItem(sIdx, iIdx, { title: e.target.value })}
                                    placeholder="Full Name"
                                    className="text-xs font-semibold"
                                  />
                                  <Input
                                    value={item.subtitle || ''}
                                    onChange={(e) => updateItem(sIdx, iIdx, { subtitle: e.target.value })}
                                    placeholder="Role & Company"
                                    className="text-xs"
                                  />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <Input
                                    type="email"
                                    inputMode="email"
                                    value={item.email || ''}
                                    onChange={(e) => updateItem(sIdx, iIdx, { email: e.target.value })}
                                    placeholder="Email address"
                                    className="text-xs"
                                  />
                                  <Input
                                    type="tel"
                                    inputMode="tel"
                                    value={item.phone || ''}
                                    onChange={(e) => updateItem(sIdx, iIdx, { phone: e.target.value })}
                                    placeholder="Phone number"
                                    className="text-xs"
                                  />
                                </div>
                                <Input
                                  value={item.description || ''}
                                  onChange={(e) => updateItem(sIdx, iIdx, { description: e.target.value })}
                                  placeholder="Relationship or note (optional)"
                                  className="text-xs"
                                />
                              </div>
                            )}

                            {(normType === 'timeline' ||
                              normType === 'showcase' ||
                              normType === 'academic' ||
                              normType === 'awards' ||
                              normType === 'publication') && (
                              <div className="space-y-2">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <Input
                                    value={item.title || ''}
                                    onChange={(e) => updateItem(sIdx, iIdx, { title: e.target.value })}
                                    placeholder={
                                      normType === 'academic'
                                        ? 'Degree / Course Title'
                                        : normType === 'showcase'
                                        ? 'Project Title'
                                        : normType === 'awards'
                                        ? 'Award / Credential Title'
                                        : normType === 'publication'
                                        ? 'Publication Title'
                                        : 'Role / Title'
                                    }
                                    className="text-xs font-semibold"
                                  />
                                  <Input
                                    value={item.subtitle || item.issuer || ''}
                                    onChange={(e) => updateItem(sIdx, iIdx, { subtitle: e.target.value, issuer: e.target.value })}
                                    placeholder={
                                      normType === 'academic'
                                        ? 'School / Institution'
                                        : normType === 'publication'
                                        ? 'Journal / Venue'
                                        : normType === 'awards'
                                        ? 'Issuing Organization'
                                        : 'Organization / Company'
                                    }
                                    className="text-xs"
                                  />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <Input
                                    value={item.date || ''}
                                    onChange={(e) => updateItem(sIdx, iIdx, { date: e.target.value })}
                                    placeholder="Date / Period (e.g. 2022 – Present)"
                                    className="text-xs"
                                  />
                                  {normType === 'showcase' || normType === 'publication' ? (
                                    <Input
                                      type="url"
                                      inputMode="url"
                                      value={item.link || ''}
                                      onChange={(e) => updateItem(sIdx, iIdx, { link: e.target.value })}
                                      placeholder="URL / DOI (optional)"
                                      className="text-xs"
                                    />
                                  ) : normType === 'academic' || normType === 'awards' ? (
                                    <Input
                                      value={item.score || ''}
                                      onChange={(e) => updateItem(sIdx, iIdx, { score: e.target.value })}
                                      placeholder={normType === 'academic' ? 'GPA / Honors' : 'Credential ID / Score'}
                                      className="text-xs"
                                    />
                                  ) : (
                                    <Input
                                      value={item.location || ''}
                                      onChange={(e) => updateItem(sIdx, iIdx, { location: e.target.value })}
                                      placeholder="Location (e.g. Remote, City)"
                                      className="text-xs"
                                    />
                                  )}
                                </div>
                                <RichTextEditor
                                  value={item.description || ''}
                                  onChange={(html) => updateItem(sIdx, iIdx, { description: html })}
                                  placeholder="Key highlights or summary..."
                                  minHeight="110px"
                                  defaultBulletList={normType === 'timeline' || normType === 'showcase'}
                                  sectionName={sec.title || activeOpt.label}
                                  roleContext={item.title || ''}
                                />
                              </div>
                            )}
                          </div>
                        ))}

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addItem(sIdx)}
                          className="text-xs gap-1 h-8"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Entry</span>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <Button
            type="button"
            variant="outline"
            onClick={() => setPickerOpen(true)}
            className="w-full h-10 border-dashed gap-1.5 text-xs font-semibold hover:border-primary/60 hover:bg-primary/5"
          >
            <Plus className="w-4 h-4 text-primary" />
            <span>Add Another Custom Section</span>
          </Button>
        </div>
      )}

      {/* Preview-Only Custom Section Layout Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-[900px] rounded-2xl bg-card border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span>Choose Custom Section Layout</span>
                </h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Click any demo-data preview to insert it into your resume.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Close layout picker"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[68vh] bg-muted/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CUSTOM_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => addSection(opt.type)}
                  className="relative text-left rounded-xl p-1.5 border border-border bg-background/70 hover:border-primary/60 hover:shadow-sm transition-all cursor-pointer group"
                >
                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                    {opt.badge && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-primary/15 text-primary">
                        {opt.badge}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <Plus className="w-2.5 h-2.5" />
                      <span>Add</span>
                    </span>
                  </div>
                  <CanvasSectionPreview
                    customType={opt.type}
                    label={opt.label}
                    accentColor={accentColor}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
