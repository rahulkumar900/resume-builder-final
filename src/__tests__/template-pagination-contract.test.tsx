import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TEMPLATES } from '@/lib/templates/definitions';
import { getTemplateComponent } from '@/lib/templates/registry';
import { paginateResume } from '@/lib/pagination';
import { ResumeData, ResumeSectionId } from '@/types/resume';

function findNestedGhostSection(html: string): string | null {
  const tokenRe = /<(\/?)(div|section|aside|main|article)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  const stack: Array<string | null> = [];
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(html)) !== null) {
    const isClose = m[1] === '/';
    const attrs = m[3] || '';
    const isSelfClosing = attrs.trimEnd().endsWith('/');
    if (isSelfClosing) continue;
    if (!isClose) {
      const ghostMatch = attrs.match(/\bdata-ghost-section="([^"]*)"/);
      const ghostVal = ghostMatch ? ghostMatch[1] : null;
      const outer = [...stack].reverse().find(Boolean);
      if (ghostVal && outer) {
        return `${ghostVal} inside ${outer}`;
      }
      stack.push(ghostVal);
    } else if (stack.length > 0) {
      stack.pop();
    }
  }
  return null;
}

const fullResumeBase: Omit<ResumeData, 'templateId'> = {
  id: 'contract-test',
  title: 'Contract Test Resume',
  status: 'completed',
  updatedAt: 'Just now',
  themeColor: '#1e3a8a',
  fontFamily: 'inter',
  personalInfo: {
    fullName: 'Aarav Mehta',
    jobTitle: 'Principal Software Engineer',
    email: 'aarav@example.com',
    phone: '+1 555-0100',
    location: 'San Francisco, CA',
    summary: 'Experienced systems engineer leading large-scale distributed architectures and developer tooling.',
  },
  experience: [
    {
      id: 'exp-1',
      role: 'Staff Engineer',
      company: 'Acme Cloud',
      location: 'SF',
      startDate: '2021',
      endDate: 'Present',
      current: true,
      highlights: ['Led platform migration reducing p99 latency by 45%.', 'Mentored 12 engineers.'],
    },
    {
      id: 'exp-2',
      role: 'Senior Engineer',
      company: 'Beta Systems',
      location: 'NYC',
      startDate: '2018',
      endDate: '2021',
      current: false,
      highlights: ['Built real-time indexing pipeline handling 100k events/sec.'],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. Computer Science',
      school: 'MIT',
      location: 'Cambridge, MA',
      graduationDate: '2018',
    },
  ],
  skills: [
    { id: 'sk-1', category: 'Languages', items: ['TypeScript', 'Go', 'Rust', 'Python'] },
    { id: 'sk-2', category: 'Infra', items: ['Kubernetes', 'Terraform', 'PostgreSQL'] },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Realtime Canvas Engine',
      technologies: ['React', 'WebGL'],
      highlights: ['60fps multi-page document renderer.'],
    },
  ],
  certifications: [
    { id: 'cert-1', name: 'AWS Solutions Architect', issuer: 'Amazon', date: '2024' },
  ],
  languages: [
    { id: 'lang-1', language: 'English', proficiency: 'Native' },
  ],
  volunteer: [
    {
      id: 'vol-1',
      role: 'Mentor',
      organization: 'CodeForAll',
      startDate: '2022',
      endDate: 'Present',
      current: true,
      highlights: ['Guided 20+ junior developers.'],
    },
  ],
  publications: [
    {
      id: 'pub-1',
      title: 'Deterministic Layout Pagination',
      publisher: 'ACM',
      date: '2024',
    },
  ],
  customSections: [
    {
      id: 'custom-stmt',
      title: 'Executive Statement',
      type: 'custom_statement',
      content: 'Committed to accessible, high-performance web applications.',
      items: [],
    },
    {
      id: 'custom-tags',
      title: 'Tag List',
      type: 'custom_tags',
      items: [{ id: 'citem-tag-1', title: 'Core', items: ['Architecture', 'Perf'] }],
    },
    {
      id: 'custom-contacts',
      title: 'Contacts',
      type: 'custom_contacts',
      items: [{ id: 'citem-contact-1', title: 'Jane Doe', subtitle: 'VP Eng', email: 'jane@example.com' }],
    },
  ],
};

const rawCamelCaseSections: ResumeSectionId[] = [
  'militaryService',
  'testScores',
  'professionalLinks',
  'socialLinks',
  'openSource',
];

describe('Template & Unified Pagination Contract across all registered templates', () => {
  it.each(TEMPLATES.map((t) => [t.id, t.name]))(
    '%s (%s): paginates without duplicating customSections or nesting data-ghost-section',
    (templateId) => {
      const resume: ResumeData = {
        ...fullResumeBase,
        templateId,
        themeColor: '#1e3a8a',
        fontFamily: 'inter',
      };

      const pages = paginateResume(resume);
      expect(pages.length).toBeGreaterThanOrEqual(1);

      const seenCustomItemIds = new Set<string>();
      const TemplateComponent = getTemplateComponent(templateId);

      pages.forEach((pageData, idx) => {
        expect(pageData.pageNumber).toBe(idx + 1);
        expect(pageData.totalPages).toBe(pages.length);

        (pageData.customSections || []).forEach((cs) => {
          (cs.items || []).forEach((item) => {
            expect(seenCustomItemIds.has(item.id)).toBe(false);
            seenCustomItemIds.add(item.id);
          });
        });

        const html = renderToStaticMarkup(React.createElement(TemplateComponent, { data: pageData }));
        expect(html.length).toBeGreaterThan(0);
        expect(findNestedGhostSection(html)).toBeNull();
      });
    }
  );

  it.each(TEMPLATES.map((t) => [t.id, t.name]))(
    '%s (%s): does not leak raw camelCase section IDs when extended sections are empty',
    (templateId) => {
      const emptyExtended: ResumeData = {
        id: 'empty-ext-test',
        title: 'Empty Ext Test',
        status: 'draft',
        updatedAt: 'Just now',
        templateId,
        themeColor: '#1e3a8a',
        fontFamily: 'inter',
        personalInfo: {
          fullName: 'Test Candidate',
          jobTitle: 'Engineer',
          email: 'test@example.com',
          phone: '',
          location: '',
          summary: '',
        },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        languages: [],
        sectionOrder: {
          singleColumn: ['summary', 'experience', ...rawCamelCaseSections],
          mainColumn: ['summary', 'experience', ...rawCamelCaseSections],
          sidebarColumn: ['skills'],
        },
      };

      const TemplateComponent = getTemplateComponent(templateId);
      const html = renderToStaticMarkup(React.createElement(TemplateComponent, { data: emptyExtended }));

      rawCamelCaseSections.forEach((secId) => {
        expect(html).not.toContain(`>${secId}<`);
      });
    }
  );
});
