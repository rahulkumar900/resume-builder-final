'use client';

import React from 'react';
import { X, Plus, Sparkles, Check } from 'lucide-react';
import { CustomSectionType, ResumeData, ResumeSectionId } from '@/types/resume';

export type QuickSectionKind =
  | 'experience'
  | 'education'
  | 'project'
  | 'skill'
  | 'certification'
  | 'internship'
  | 'language';

const CORE_SECTION_OPTIONS: Array<{
  kind?: QuickSectionKind;
  sectionId: ResumeSectionId;
  label: string;
  desc: string;
}> = [
  { sectionId: 'summary', label: 'Summary', desc: 'Professional overview' },
  { kind: 'experience', sectionId: 'experience', label: 'Experience', desc: 'Work history & achievements' },
  { kind: 'education', sectionId: 'education', label: 'Education', desc: 'Degrees, school & GPA' },
  { kind: 'project', sectionId: 'projects', label: 'Projects', desc: 'Key builds & live links' },
  { kind: 'skill', sectionId: 'skills', label: 'Skills', desc: 'Technical & core skills' },
  { kind: 'certification', sectionId: 'certifications', label: 'Certifications', desc: 'Credentials & licenses' },
  { kind: 'internship', sectionId: 'internships', label: 'Internships', desc: 'Early career & training' },
  { kind: 'language', sectionId: 'languages', label: 'Languages', desc: 'Spoken & written fluency' },
];

const CUSTOM_BLOCK_OPTIONS: Array<{
  type: CustomSectionType;
  label: string;
  desc: string;
}> = [
  { type: 'custom_timeline', label: 'Timeline', desc: 'Dated roles or milestones' },
  { type: 'custom_showcase', label: 'Showcase', desc: 'Portfolio & tag highlights' },
  { type: 'custom_academic', label: 'Academic', desc: 'Courses, honors & scores' },
  { type: 'custom_awards', label: 'Accreditations', desc: 'Awards & recognitions' },
  { type: 'custom_publication', label: 'Publications', desc: 'Papers, talks & articles' },
  { type: 'custom_tags', label: 'Tag List', desc: 'Compact keyword groups' },
  { type: 'custom_levels', label: 'Levels', desc: 'Proficiency bars & ratings' },
  { type: 'custom_metrics', label: 'Key Metrics', desc: 'High-impact KPI numbers' },
  { type: 'custom_statement', label: 'Statement', desc: 'Freeform text block' },
  { type: 'custom_contacts', label: 'Contacts', desc: 'References & details' },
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
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] rounded-2xl bg-card border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
          <div>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#14805a]" />
              <span>Manage &amp; Add Sections</span>
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {afterSectionLabel ? (
                <>
                  Inserting after <span className="font-semibold text-foreground">{afterSectionLabel}</span> &middot; Click any section to toggle Active / Inactive
                </>
              ) : (
                'Click any section below to toggle it Active or Inactive'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Close add section modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 max-h-[70vh] overflow-y-auto space-y-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Standard Resume Sections
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CORE_SECTION_OPTIONS.map((opt) => {
                const active = isSectionActive(resume, opt.sectionId);
                return (
                  <button
                    key={opt.sectionId}
                    type="button"
                    onClick={() => onToggleSection(opt.sectionId, active, opt.kind)}
                    className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer group ${
                      active
                        ? 'border-[#14805a]/50 bg-[#14805a]/8 hover:bg-[#14805a]/14'
                        : 'border-border bg-muted/25 opacity-75 hover:opacity-100 hover:bg-secondary/70 hover:border-[#14805a]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">{opt.label}</span>
                      <span
                        className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                          active
                            ? 'bg-[#14805a] text-white'
                            : 'bg-muted text-muted-foreground group-hover:bg-[#14805a]/15 group-hover:text-[#14805a]'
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
                    <p className="text-[11px] text-muted-foreground mt-0.5">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Custom Section Layouts
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CUSTOM_BLOCK_OPTIONS.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => onSelectCustomBlock(opt.type, opt.label)}
                  className="text-left p-2.5 rounded-xl border border-border bg-muted/30 hover:bg-secondary/70 hover:border-[#14805a]/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">{opt.label}</span>
                    <Plus className="w-3.5 h-3.5 text-[#14805a] opacity-70 group-hover:opacity-100" />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
