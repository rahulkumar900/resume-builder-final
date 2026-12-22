'use client';

import React, { useMemo, useState } from 'react';
import { X, Plus, Sparkles, Check, Search } from 'lucide-react';
import { CustomSectionType, ResumeData, ResumeSectionId } from '@/types/resume';
import { SECTION_METAS } from '@/components/builder/SectionReorderModal';
import { CanvasSectionPreview } from './CanvasSectionPreview';

export type QuickSectionKind =
  | 'experience'
  | 'education'
  | 'project'
  | 'skill'
  | 'certification'
  | 'internship'
  | 'language';

const QUICK_KIND_MAP: Partial<Record<ResumeSectionId, QuickSectionKind>> = {
  experience: 'experience',
  education: 'education',
  projects: 'project',
  skills: 'skill',
  certifications: 'certification',
  internships: 'internship',
  languages: 'language',
};

const SECTION_GROUPS: Array<{
  key: string;
  pill: string;
  title: string;
  ids: ResumeSectionId[];
}> = [
  {
    key: 'core',
    pill: 'Core',
    title: 'Core Sections',
    ids: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages'],
  },
  {
    key: 'roles',
    pill: 'Roles',
    title: 'Additional Roles & Experience',
    ids: ['internships', 'freelance', 'volunteer', 'leadership', 'teaching', 'extracurricular', 'militaryService'],
  },
  {
    key: 'academic',
    pill: 'Academic',
    title: 'Academic & Research',
    ids: ['research', 'publications', 'conferences', 'patents', 'courses', 'testScores'],
  },
  {
    key: 'credentials',
    pill: 'Credentials',
    title: 'Credentials & Recognition',
    ids: ['achievements', 'awards', 'licenses', 'organizations'],
  },
  {
    key: 'showcase',
    pill: 'Showcase',
    title: 'Links & Showcase',
    ids: ['portfolio', 'openSource', 'speaking', 'professionalLinks', 'socialLinks'],
  },
  {
    key: 'closing',
    pill: 'Closing',
    title: 'Closing & References',
    ids: ['interests', 'references', 'declaration'],
  },
];

const ALL_FORMS_SECTION_IDS: ResumeSectionId[] = SECTION_GROUPS.flatMap((g) => g.ids);

const CUSTOM_BLOCK_OPTIONS: Array<{
  type: CustomSectionType;
  label: string;
  badge?: string;
}> = [
  { type: 'custom_metrics', label: 'Key Metrics', badge: 'Unique' },
  { type: 'custom_timeline', label: 'Custom Timeline' },
  { type: 'custom_tags', label: 'Custom Tag List' },
  { type: 'custom_levels', label: 'Custom Levels' },
  { type: 'custom_statement', label: 'Custom Statement' },
  { type: 'custom_contacts', label: 'Custom Contacts' },
  { type: 'custom_showcase', label: 'Custom Showcase' },
  { type: 'custom_academic', label: 'Custom Academic' },
  { type: 'custom_awards', label: 'Custom Accreditations' },
  { type: 'custom_publication', label: 'Custom Publications' },
];

const ALWAYS_VISIBLE_CORE_SECTIONS = new Set<ResumeSectionId>([
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
]);

function isSectionActive(resume: ResumeData, sectionId: ResumeSectionId): boolean {
  const hidden = new Set(resume.hiddenSections || []);
  if (hidden.has(sectionId)) return false;

  if (ALWAYS_VISIBLE_CORE_SECTIONS.has(sectionId)) return true;
  if (sectionId === 'declaration') {
    return Boolean(resume.declaration?.text || resume.declaration?.place);
  }
  const val = resume[sectionId as keyof ResumeData];
  if (Array.isArray(val)) return val.length > 0;
  return false;
}

interface CanvasAddSectionModalProps {
  open: boolean;
  resume: ResumeData;
  afterSectionLabel?: string;
  onClose: () => void;
  onToggleSection: (
    sectionId: ResumeSectionId,
    currentlyActive: boolean,
    kind?: QuickSectionKind
  ) => void;
  onSelectCustomBlock: (type: CustomSectionType, label: string) => void;
}

export function CanvasAddSectionModal({
  open,
  resume,
  afterSectionLabel,
  onClose,
  onToggleSection,
  onSelectCustomBlock,
}: CanvasAddSectionModalProps) {
  const [tab, setTab] = useState<'sections' | 'custom'>('sections');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SECTION_GROUPS.filter((g) => groupFilter === 'all' || g.key === groupFilter)
      .map((group) => ({
        title: group.title,
        ids: group.ids.filter((id) => {
          if (!q) return true;
          const meta = SECTION_METAS[id];
          return (
            meta?.label.toLowerCase().includes(q) ||
            id.toLowerCase().includes(q) ||
            group.title.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((group) => group.ids.length > 0);
  }, [search, groupFilter]);

  const filteredCustom = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CUSTOM_BLOCK_OPTIONS.filter((opt) => {
      if (!q) return true;
      return opt.label.toLowerCase().includes(q);
    });
  }, [search]);

  if (!open) return null;

  const accentColor = resume.themeColor || '#14805a';
  const activeCount = ALL_FORMS_SECTION_IDS.filter((id) => isSectionActive(resume, id)).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[3px] flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[940px] rounded-2xl bg-card border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/25">
          <div>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#14805a]" />
              <span>Manage &amp; Add Sections</span>
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {afterSectionLabel ? (
                <>
                  Inserting after <span className="font-semibold text-foreground">{afterSectionLabel}</span> &middot; Click any preview to toggle
                </>
              ) : (
                `${activeCount} of ${ALL_FORMS_SECTION_IDS.length} active · Click any preview card to toggle`
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            aria-label="Close add section modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs + Search */}
        <div className="px-5 py-3 border-b border-border bg-background space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex rounded-full bg-muted p-0.5 border border-border/60">
              <button
                type="button"
                onClick={() => setTab('sections')}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  tab === 'sections'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Resume Sections ({ALL_FORMS_SECTION_IDS.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('custom')}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  tab === 'custom'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Custom Layouts ({CUSTOM_BLOCK_OPTIONS.length})
              </button>
            </div>

            <div className="relative flex-1 min-w-[180px] max-w-[260px]">
              <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sections..."
                className="w-full pl-8 pr-3 py-1.5 rounded-full border border-border bg-muted/40 focus:bg-background text-xs focus:outline-none focus:ring-2 focus:ring-[#14805a]/25 focus:border-[#14805a] transition-colors"
              />
            </div>
          </div>

          {tab === 'sections' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setGroupFilter('all')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                  groupFilter === 'all'
                    ? 'bg-[#14805a] text-white'
                    : 'bg-muted/70 text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                All
              </button>
              {SECTION_GROUPS.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => setGroupFilter(g.key)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                    groupFilter === g.key
                      ? 'bg-[#14805a] text-white'
                      : 'bg-muted/70 text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  {g.pill}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Preview-Only Grid Body */}
        <div className="p-5 overflow-y-auto max-h-[64vh] bg-muted/20 space-y-5">
          {tab === 'sections' ? (
            filteredGroups.length > 0 ? (
              filteredGroups.map((group) => (
                <div key={group.title}>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2.5 px-0.5">
                    {group.title}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {group.ids.map((sectionId) => {
                      const meta = SECTION_METAS[sectionId];
                      if (!meta) return null;
                      const active = isSectionActive(resume, sectionId);

                      return (
                        <button
                          key={sectionId}
                          type="button"
                          onClick={() => onToggleSection(sectionId, active, QUICK_KIND_MAP[sectionId])}
                          className={`relative text-left rounded-xl p-1.5 border transition-all duration-150 cursor-pointer group hover:-translate-y-0.5 ${
                            active
                              ? 'border-[#14805a] bg-[#14805a]/8 ring-1 ring-[#14805a]/25 shadow-sm'
                              : 'border-border bg-background/70 hover:border-[#14805a]/50 hover:shadow-md'
                          }`}
                        >
                          <div className="absolute top-2.5 right-2.5 z-10">
                            <span
                              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold shadow-xs ${
                                active
                                  ? 'bg-[#14805a] text-white'
                                  : 'bg-muted/95 text-muted-foreground group-hover:bg-[#14805a]/15 group-hover:text-[#14805a]'
                              }`}
                            >
                              {active ? (
                                <>
                                  <Check className="w-2.5 h-2.5" />
                                  <span>Active</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-2.5 h-2.5" />
                                  <span>Inactive</span>
                                </>
                              )}
                            </span>
                          </div>
                          <CanvasSectionPreview
                            sectionId={sectionId}
                            label={meta.label}
                            accentColor={accentColor}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-xs text-muted-foreground">
                No sections match &ldquo;{search}&rdquo;.
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredCustom.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => onSelectCustomBlock(opt.type, opt.label)}
                  className="relative text-left rounded-xl p-1.5 border border-border bg-background/70 hover:border-[#14805a]/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-pointer group"
                >
                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                    {opt.badge && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#14805a]/15 text-[#14805a]">
                        {opt.badge}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-muted/95 text-muted-foreground group-hover:bg-[#14805a] group-hover:text-white transition-colors">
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
          )}
        </div>
      </div>
    </div>
  );
}
