import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTemplateComponent } from '@/lib/templates/registry';
import { UnifiedResumeTemplate } from '@/components/resume-templates/UnifiedResumeTemplate';
import { TEMPLATES } from '@/lib/templates/definitions';
import { paginateResume } from '@/lib/pagination';
import { ResumeData } from '@/types/resume';

const mockResumeData: ResumeData = {
  id: 'unified-test',
  title: 'Unified Template Test',
  status: 'completed',
  updatedAt: 'Just now',
  templateId: 'classic',
  themeColor: '#1a73e8',
  fontFamily: 'lora',
  personalInfo: {
    fullName: 'Alex Morgan',
    jobTitle: 'Senior Product Designer',
    email: 'alex@example.com',
    phone: '+1 555 123 4567',
    location: 'Berlin, Germany',
    summary: 'Product designer with 8+ years of experience shaping B2B and consumer products.',
  },
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Product Designer',
      company: 'Northwind Labs',
      location: 'Berlin',
      startDate: '2021',
      endDate: 'Present',
      current: true,
      highlights: ['Led redesign of analytics suite', 'Built design system adopted by 40+ engineers'],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.Des, Interaction Design',
      school: 'National Institute of Design',
      location: 'India',
      graduationDate: '2016',
    },
  ],
  skills: [
    {
      id: 'sk-1',
      category: 'Design',
      items: ['Figma', 'User Research', 'Prototyping'],
      levels: { Figma: 'Expert', 'User Research': 'Advanced', Prototyping: 'Expert' },
    },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Open source icon set',
      technologies: ['SVG', 'React'],
      highlights: ['400+ icons used by 2,000 projects'],
    },
  ],
  certifications: [
    { id: 'cert-1', name: 'Google UX Design', issuer: 'Coursera', date: '2022' },
  ],
  languages: [
    { id: 'lang-1', language: 'English', proficiency: 'Native' },
  ],
};

describe('Unified Resume Builder.html Templates', () => {
  it('registers all 26 templates and resolves them to UnifiedResumeTemplate', () => {
    expect(TEMPLATES).toHaveLength(26);
    for (const t of TEMPLATES) {
      expect(getTemplateComponent(t.id)).toBe(UnifiedResumeTemplate);
    }
  });

  it('renders single-column Classic template with CSS variables and Ghost DOM hooks', () => {
    const html = renderToStaticMarkup(<UnifiedResumeTemplate data={mockResumeData} />);
    expect(html).toContain('rb-page t-classic');
    expect(html).toContain('--ac:#1a73e8');
    expect(html).toContain('data-ghost-col="single"');
    expect(html).toContain('Alex Morgan');
  });

  it('renders two-column Sidebar, Aurora, and Obsidian templates with skill meter bars', () => {
    for (const tpl of ['nova', 'aurora', 'obsidian'] as const) {
      const html = renderToStaticMarkup(
        <UnifiedResumeTemplate data={{ ...mockResumeData, templateId: tpl }} />
      );
      expect(html).toContain(`rb-page t-${tpl} two`);
      expect(html).toContain('data-ghost-col="main"');
      expect(html).toContain('data-ghost-col="sidebar"');
      expect(html).toContain('rb-mt');
    }
  });

  it('renders single-column Colorblock, Metro, Stamp, and Swiss templates cleanly', () => {
    for (const tpl of ['colorblock', 'metro', 'stamp', 'swiss'] as const) {
      const html = renderToStaticMarkup(
        <UnifiedResumeTemplate data={{ ...mockResumeData, templateId: tpl }} />
      );
      expect(html).toContain(`rb-page t-${tpl}`);
      expect(html).toContain('data-ghost-col="single"');
    }
  });

  it('renders two-column Signature template with monogram and handwritten signature', () => {
    const html = renderToStaticMarkup(
      <UnifiedResumeTemplate data={{ ...mockResumeData, templateId: 'signature' }} />
    );
    expect(html).toContain('rb-page t-signature two hdt');
    expect(html).toContain('rb-sig');
    expect(html).toContain('data-ghost-col="main"');
    expect(html).toContain('data-ghost-col="sidebar"');
  });

  it('renders single-column Concordance template with role index and skill matrix', () => {
    const html = renderToStaticMarkup(
      <UnifiedResumeTemplate data={{ ...mockResumeData, templateId: 'concordance' }} />
    );
    expect(html).toContain('rb-page t-concordance');
    expect(html).toContain('roles indexed');
    expect(html).toContain('rb-nm');
    expect(html).toContain('rb-mx');
  });

  it('paginates every registered template cleanly without throwing', () => {
    for (const t of TEMPLATES) {
      const pages = paginateResume({ ...mockResumeData, templateId: t.id });
      expect(pages.length).toBeGreaterThanOrEqual(1);
      expect(pages[0].pageNumber).toBe(1);
    }
  });
});
