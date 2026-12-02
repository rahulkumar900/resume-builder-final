'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/dashboard/Navbar';
import { Footer } from '@/components/dashboard/Footer';
import { TEMPLATES } from '@/lib/templates';
import { TemplateId, TemplateDefinition } from '@/types/resume';
import { ResumeTemplateCard } from '@/components/common/ResumeTemplateCard';
import { TemplateCardRealPreview } from '@/components/common/TemplateCardRealPreview';
import {
  ShieldCheck,
  Sliders,
  Check,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const PALETTES = [
  { name: 'Forest Emerald', hex: '#15803d' },
  { name: 'Royal Blue', hex: '#2563eb' },
  { name: 'Deep Slate', hex: '#1e293b' },
  { name: 'Violet Indigo', hex: '#7c3aed' },
  { name: 'Warm Amber', hex: '#d97706' },
  { name: 'Ruby Rose', hex: '#e11d48' },
];

interface TemplatesShowcaseClientProps {
  embedded?: boolean;
  limit?: number;
}

export function TemplatesShowcaseClient({
  embedded = false,
  limit,
}: TemplatesShowcaseClientProps = {}) {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<'all' | 'single' | 'double' | 'ats' | 'executive' | 'creative'>('all');
  const [selectedColor, setSelectedColor] = useState('#15803d');
  const [previewModalTemplate, setPreviewModalTemplate] = useState<{
    template: TemplateDefinition;
    color: string;
  } | null>(null);

  const filtered = TEMPLATES.filter((tpl) => {
    if (activeFilter === 'single') return tpl.layout === 'single';
    if (activeFilter === 'double') return tpl.layout === 'double';
    if (activeFilter === 'ats') return tpl.layout === 'single' || ['stamp', 'boxed_engineer', 'career_gantt'].includes(tpl.id);
    if (activeFilter === 'creative') return ['neon_creative', 'neobrutalist', 'stamp', 'boxed_engineer', 'marginalia', 'dossier', 'monogram', 'binder_tabs', 'competency_radar'].includes(tpl.id);
    if (activeFilter === 'executive') return ['executive_finance', 'infrastructure_engineer', 'editorial_hr', 'accentbar', 'numbered', 'boxed_engineer', 'marginalia', 'career_gantt', 'monogram', 'dossier'].includes(tpl.id);
    return true;
  });

  const displayedTemplates = limit ? filtered.slice(0, limit) : filtered;

  const showcaseContent = (
    <div className="w-full space-y-8">
      {/* Controls Bar: Clean Pill Filters & Live Color Picker */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
          {[
            { id: 'all', label: `All (${TEMPLATES.length})` },
            { id: 'ats', label: 'ATS-friendly' },
            { id: 'single', label: 'Single column' },
            { id: 'double', label: 'Two column' },
            { id: 'creative', label: 'Creative' },
            { id: 'executive', label: 'Executive' },
          ].map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id as any)}
                className={`px-5 py-2.5 text-sm font-semibold rounded-full border whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0f2219] dark:bg-[#e9f2ed] text-[#f3f6f4] dark:text-[#0f2219] border-[#0f2219] dark:border-[#e9f2ed] shadow-xs'
                    : 'bg-card text-foreground border-border hover:border-ring'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Color Switcher */}
        <div className="flex items-center gap-2.5 shrink-0 px-4 py-2 rounded-full bg-card border border-border">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 whitespace-nowrap">
            <Sliders className="w-3.5 h-3.5" />
            <span>Palette:</span>
          </span>
          <div className="flex items-center gap-1.5">
            {PALETTES.map((p) => (
              <button
                key={p.hex}
                type="button"
                onClick={() => setSelectedColor(p.hex)}
                title={p.name}
                style={{ backgroundColor: p.hex }}
                className={`w-5 h-5 rounded-full transition-transform flex items-center justify-center cursor-pointer ${
                  selectedColor === p.hex
                    ? 'scale-110 ring-2 ring-offset-2 ring-ring dark:ring-offset-[#0b1511]'
                    : 'hover:scale-105'
                }`}
              >
                {selectedColor === p.hex && <Check className="w-3 h-3 text-white stroke-[3]" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {displayedTemplates.map((tpl) => (
          <ResumeTemplateCard
            key={tpl.id}
            template={tpl}
            initialColor={selectedColor}
            onSelect={(tplId, color) => {
              router.push(`/create?template=${tplId}&color=${encodeURIComponent(color)}`);
            }}
            onPreview={(template, color) => {
              setPreviewModalTemplate({ template, color });
            }}
          />
        ))}
      </div>

      {/* High-Resolution Template Fullscreen Preview Modal (Mobile & Desktop) */}
      {previewModalTemplate && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-hidden animate-in fade-in duration-200"
          onClick={() => setPreviewModalTemplate(null)}
        >
          <div
            className="relative bg-white dark:bg-[#161614] rounded-2xl sm:rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Header */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between shrink-0 bg-slate-50/80 dark:bg-card">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="p-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                    {previewModalTemplate.template.name}
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {previewModalTemplate.template.layout === 'double' ? 'Two-Column ATS Layout' : 'Single-Column Classic ATS'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const tplId = previewModalTemplate.template.id;
                    const color = previewModalTemplate.color;
                    setPreviewModalTemplate(null);
                    router.push(`/create?template=${tplId}&color=${encodeURIComponent(color)}`);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center gap-1.5 min-h-[38px]"
                >
                  <span>Use This Template</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewModalTemplate(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                  title="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Scrollable Real Vector Preview */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex items-center justify-center bg-slate-100/70 dark:bg-black/30">
              <div className="w-full max-w-[580px] shadow-2xl rounded-lg overflow-hidden border border-slate-200 dark:border-white/10">
                <TemplateCardRealPreview
                  templateId={previewModalTemplate.template.id}
                  themeColor={previewModalTemplate.color}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return showcaseContent;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-slate-900 dark:text-slate-100 pt-16 transition-colors duration-300">
      <Navbar />

      {/* Hero Header */}
      <section className="bg-transparent border-b border-border py-14 px-6 text-center">
        <div className="max-w-[1160px] mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-secondary text-accent-foreground text-xs font-semibold border border-ring/25 shadow-2xs">
            <ShieldCheck className="w-4 h-4" />
            50 ATS-Friendly Templates
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
            Resume <mark className="mark-gold">templates</mark> for every role
          </h1>
          <p className="text-base sm:text-[17px] text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Pick a single-column, two-column, or creative layout. Switch templates anytime without losing what you wrote, and download as PDF or Word.
          </p>
        </div>
      </section>

      {/* Showcase Workspace */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-6 py-10">
        {showcaseContent}
      </main>

      <Footer />
    </div>
  );
}
