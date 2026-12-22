'use client';

import React from 'react';
import { CustomSectionType, ResumeSectionId } from '@/types/resume';

interface CanvasSectionPreviewProps {
  sectionId?: ResumeSectionId;
  customType?: CustomSectionType;
  label: string;
  accentColor?: string;
}

/**
 * Miniature resume-sheet preview showing how a Forms-mode section or custom
 * layout will render on the Canvas with the active template accent color.
 */
export function CanvasSectionPreview({
  sectionId,
  customType,
  label,
  accentColor = '#14805a',
}: CanvasSectionPreviewProps) {
  const key = customType || sectionId || 'summary';

  const Header = ({ title }: { title: string }) => (
    <div
      className="text-[9px] font-bold uppercase tracking-[0.12em] pb-1 mb-2 pr-14 truncate"
      style={{ color: accentColor, borderBottom: `1.5px solid ${accentColor}` }}
    >
      {title}
    </div>
  );

  const renderBody = () => {
    switch (key) {
      case 'summary':
      case 'declaration':
      case 'custom_statement':
        return (
          <div className="space-y-1.5 text-[9.5px] leading-relaxed text-slate-600">
            <p>
              {key === 'declaration'
                ? 'I hereby declare that the information provided above is true and correct to the best of my knowledge.'
                : 'Product-focused professional with 7+ years delivering measurable outcomes across cross-functional teams.'}
            </p>
            {key === 'declaration' && (
              <div className="flex justify-between pt-2 text-[8.5px] text-slate-500">
                <span>Place: San Francisco</span>
                <span>Date: Dec 2026</span>
              </div>
            )}
          </div>
        );

      case 'skills':
      case 'interests':
      case 'custom_tags':
        return (
          <div className="flex flex-wrap gap-1.5">
            {(key === 'interests'
              ? ['Photography', 'Open Source', 'Trail Running', 'Chess']
              : ['TypeScript', 'React', 'System Design', 'SQL', 'Figma']
            ).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-full text-[8.5px] font-medium text-slate-700"
                style={{ backgroundColor: `color-mix(in srgb, ${accentColor} 12%, #fff)` }}
              >
                {tag}
              </span>
            ))}
          </div>
        );

      case 'languages':
      case 'custom_levels':
        return (
          <div className="space-y-2">
            {[
              { name: key === 'languages' ? 'English' : 'Leadership', lvl: '95%', label: 'Native' },
              { name: key === 'languages' ? 'Spanish' : 'Analytics', lvl: '75%', label: 'Advanced' },
              { name: key === 'languages' ? 'French' : 'Strategy', lvl: '60%', label: 'Intermediate' },
            ].map((row) => (
              <div key={row.name} className="space-y-0.5">
                <div className="flex justify-between text-[9px]">
                  <span className="font-semibold text-slate-800">{row.name}</span>
                  <span className="text-slate-500">{row.label}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: row.lvl, backgroundColor: accentColor }} />
                </div>
              </div>
            ))}
          </div>
        );

      case 'custom_metrics':
        return (
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { val: '24%', name: 'Activation lift', sub: 'Redesign impact' },
              { val: '40+', name: 'Team members', sub: 'Cross-functional' },
            ].map((m) => (
              <div
                key={m.name}
                className="pl-2"
                style={{ borderLeft: `2.5px solid ${accentColor}` }}
              >
                <div className="text-[14px] font-bold leading-tight" style={{ color: accentColor }}>
                  {m.val}
                </div>
                <div className="text-[8.5px] font-semibold text-slate-800">{m.name}</div>
                <div className="text-[7.5px] text-slate-500">{m.sub}</div>
              </div>
            ))}
          </div>
        );

      case 'references':
      case 'custom_contacts':
        return (
          <div className="grid grid-cols-2 gap-2.5 text-[8.5px]">
            {[
              { name: 'Priya Nair', role: 'Head of Product, Northwind', contact: 'priya@example.com' },
              { name: 'Daniel Reyes', role: 'Design Director, Brightpath', contact: '+1 555 014 2099' },
            ].map((r) => (
              <div key={r.name} className="space-y-0.5">
                <div className="font-bold text-slate-900">{r.name}</div>
                <div className="text-slate-600">{r.role}</div>
                <div style={{ color: accentColor }}>{r.contact}</div>
              </div>
            ))}
          </div>
        );

      case 'professionalLinks':
      case 'socialLinks':
        return (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[9px]">
            {(key === 'socialLinks'
              ? [
                  { l: 'LinkedIn', u: 'linkedin.com/in/alex' },
                  { l: 'X', u: 'x.com/alexdev' },
                ]
              : [
                  { l: 'Portfolio', u: 'alexmorgan.dev' },
                  { l: 'GitHub', u: 'github.com/alex' },
                ]
            ).map((item) => (
              <div key={item.l}>
                <span className="font-semibold text-slate-800">{item.l}: </span>
                <span className="underline" style={{ color: accentColor }}>
                  {item.u}
                </span>
              </div>
            ))}
          </div>
        );

      case 'testScores':
        return (
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[9px]">
            {[
              { t: 'GRE Quantitative', s: '168 / 170' },
              { t: 'IELTS Academic', s: '8.5 / 9.0' },
            ].map((row) => (
              <div
                key={row.t}
                className="flex justify-between pb-1"
                style={{ borderBottom: `1px solid color-mix(in srgb, ${accentColor} 20%, transparent)` }}
              >
                <span className="font-semibold text-slate-800">{row.t}</span>
                <span className="font-bold" style={{ color: accentColor }}>
                  {row.s}
                </span>
              </div>
            ))}
          </div>
        );

      case 'education':
      case 'courses':
      case 'custom_academic':
        return (
          <div className="space-y-1 text-[9px]">
            <div className="flex justify-between font-bold text-slate-900">
              <span>{key === 'courses' ? 'System Design Workshop' : 'B.Sc. Computer Science'}</span>
              <span className="font-normal text-slate-500">2024</span>
            </div>
            <div className="text-slate-600">
              {key === 'courses' ? 'Coursera · Verified Certificate' : 'State University · GPA: 3.9/4.0'}
            </div>
          </div>
        );

      case 'certifications':
      case 'awards':
      case 'achievements':
      case 'licenses':
      case 'organizations':
      case 'conferences':
      case 'patents':
      case 'publications':
      case 'speaking':
      case 'custom_awards':
      case 'custom_publication':
        return (
          <div className="space-y-1 text-[9px]">
            <div className="flex justify-between font-bold text-slate-900">
              <span>{label} Title</span>
              <span className="font-normal text-slate-500">2024</span>
            </div>
            <div className="text-slate-600">Issuing Organization · Highlight</div>
            {(key === 'achievements' || key === 'awards' || key === 'publications' || key === 'patents') && (
              <p className="text-[8.5px] text-slate-500 leading-snug pt-0.5">
                Brief supporting summary describing impact and recognition.
              </p>
            )}
          </div>
        );

      case 'projects':
      case 'portfolio':
      case 'openSource':
      case 'custom_showcase':
      default:
        return (
          <div className="space-y-1 text-[9px]">
            <div className="flex justify-between font-bold text-slate-900">
              <span>{label} Title</span>
              <span className="font-normal text-slate-500">2023 – Present</span>
            </div>
            <div className="text-slate-600">Organization Name, City</div>
            <ul className="list-disc pl-3.5 text-[8.5px] text-slate-600 space-y-0.5 pt-0.5">
              <li>Delivered measurable outcomes across core workflows.</li>
              <li>Collaborated with cross-functional teams to ship faster.</li>
            </ul>
          </div>
        );
    }
  };

  return (
    <div className="h-full rounded-lg bg-white border border-slate-200 shadow-sm p-3.5 text-left">
      <Header title={label} />
      {renderBody()}
    </div>
  );
}
