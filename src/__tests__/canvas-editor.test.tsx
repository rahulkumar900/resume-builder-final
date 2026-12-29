import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResumeData } from '@/types/resume';
import {
  applyCanvasPlaceholders,
  isPlaceholderText,
  matchCanvasTarget,
  matchSectionHeading,
  deleteCanvasItemById,
  moveOrDuplicateCanvasItem,
} from '@/components/builder/CanvasFieldMatcher';
import { CanvasStudioMode } from '@/components/builder/CanvasStudioMode';
import { CanvasAddSectionModal } from '@/components/builder/canvas/CanvasAddSectionModal';
import { CanvasSectionToolbar } from '@/components/builder/canvas/CanvasSectionToolbar';

function makeBaseResume(overrides: Partial<ResumeData> = {}): ResumeData {
  return {
    id: 'test-resume',
    title: 'Test Resume',
    status: 'draft',
    updatedAt: '2026-12-09T00:00:00Z',
    templateId: 'ribbon',
    themeColor: '#14805a',
    fontFamily: 'inter',
    personalInfo: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
      summary: '',
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    ...overrides,
  };
}

describe('Canvas Editor: Placeholders & Empty HTML Handling', () => {
  it('fills placeholders for empty personal, summary, and core sections', () => {
    const emptyResume = makeBaseResume();
    const filled = applyCanvasPlaceholders(emptyResume);

    expect(filled.personalInfo.fullName).toBe('Your Full Name');
    expect(filled.personalInfo.jobTitle).toBe('Target Job Title');
    expect(filled.personalInfo.summary).toBe(
      'Write a brief 2-3 sentence summary of your experience and strengths.'
    );
    expect(filled.experience).toHaveLength(1);
    expect(filled.experience[0].role).toBe('Role Title');
    expect(filled.education).toHaveLength(1);
    expect(filled.education[0].gpa).toBe('3.8 / 4.0');
    expect(filled.skills).toHaveLength(1);
    expect(filled.projects).toHaveLength(1);
    expect(filled.certifications).toHaveLength(1);
    expect(filled.languages).toHaveLength(1);
  });

  it('treats empty rich-text HTML like <p></p> and <p><br></p> as empty for summary & highlights', () => {
    const resume = makeBaseResume({
      personalInfo: {
        ...makeBaseResume().personalInfo,
        summary: '<p><br></p>',
      },
      education: [
        {
          id: 'edu-1',
          degree: 'B.Tech',
          school: 'IIT',
          location: 'Delhi',
          graduationDate: '2024',
          gpa: '',
          highlights: ['<p></p>'],
        },
      ],
    });

    const filled = applyCanvasPlaceholders(resume);
    expect(filled.personalInfo.summary).toBe(
      'Write a brief 2-3 sentence summary of your experience and strengths.'
    );
    expect(filled.education[0].gpa).toBe('3.8 / 4.0');
    expect(filled.education[0].highlights?.[0]).toBe(
      'Relevant coursework, honors, or GPA highlights.'
    );
  });

  it('fills placeholders for extended sections when present', () => {
    const resume = makeBaseResume({
      awards: [{ id: 'aw-1', title: '', issuer: '', date: '' }],
      declaration: { text: '', place: '', date: '', signatureName: '' },
    });

    const filled = applyCanvasPlaceholders(resume);
    expect(filled.awards?.[0].title).toBe('Award Title');
    expect(filled.awards?.[0].issuer).toBe('Issuing Organization');
    expect(filled.declaration?.text).toBe(
      'I hereby declare that the information provided above is true and accurate.'
    );
  });

  it('detects exact, prefixed GPA, and combined placeholder strings via isPlaceholderText', () => {
    expect(isPlaceholderText('Your Full Name')).toBe(true);
    expect(isPlaceholderText('GPA: 3.8 / 4.0')).toBe(true);
    expect(isPlaceholderText('Jan 2024 - Present')).toBe(true);
    expect(isPlaceholderText('Role Title • Company Name')).toBe(true);
    expect(isPlaceholderText('Company Name • City, Country')).toBe(true);
    expect(isPlaceholderText('Acme Corporation')).toBe(false);
    expect(isPlaceholderText('')).toBe(false);
  });
});

describe('Canvas Editor: Field Matching & In-Place Mutations', () => {
  it('matches personal, experience, education, and bullet fields and applies updates', () => {
    const resume = makeBaseResume({
      personalInfo: {
        ...makeBaseResume().personalInfo,
        fullName: 'Aarav Sharma',
        summary: 'Built scalable cloud platforms.',
      },
      experience: [
        {
          id: 'exp-1',
          role: 'Senior Engineer',
          company: 'TechCorp',
          location: 'Bengaluru',
          startDate: 'Jan 2022',
          endDate: 'Present',
          current: true,
          highlights: ['Led migration to Next.js reducing latency by 40%'],
        },
      ],
      education: [
        {
          id: 'edu-1',
          degree: 'B.Tech CS',
          school: 'NIT',
          location: 'Jaipur',
          graduationDate: '2021',
          gpa: '9.1',
          highlights: ['Dean Merit List'],
        },
      ],
    });

    const nameTarget = matchCanvasTarget('Aarav Sharma', resume);
    expect(nameTarget?.id).toBe('personal-fullName');
    const namePatch = nameTarget?.applyValue(resume, 'Aarav K. Sharma');
    expect(namePatch?.personalInfo?.fullName).toBe('Aarav K. Sharma');

    const bulletTarget = matchCanvasTarget('Led migration to Next.js reducing latency by 40%', resume);
    expect(bulletTarget?.id).toBe('exp-0-hl-0');
    expect(bulletTarget?.isHighlightBullet).toBe(true);
    const addedPatch = bulletTarget?.onAddBullet?.(resume);
    expect(addedPatch?.experience?.[0].highlights).toHaveLength(2);

    const eduTarget = matchCanvasTarget('B.Tech CS', resume);
    expect(eduTarget?.id).toBe('edu-0-degree');
  });

  it('matches and updates placeholder skills, button chips, comma-separated lists, and grouped lines', () => {
    const emptyFilled = applyCanvasPlaceholders(makeBaseResume());
    const chipTarget = matchCanvasTarget('Skill 1', emptyFilled);
    expect(chipTarget?.id).toBe('skill-0-item-0');

    // Editing a placeholder skill chip commits cleanly even when resume.skills was empty
    const seededPatch = chipTarget?.applyValue(makeBaseResume(), 'TypeScript');
    expect(seededPatch?.skills?.[0].items[0]).toBe('TypeScript');

    // Adding a skill chip inserts a new skill right after
    const addedSkillPatch = chipTarget?.onAddBullet?.(makeBaseResume());
    expect(addedSkillPatch?.skills?.[0].items).toContain('New Skill');

    // Grouped "Category: item1, item2" line
    const groupedResume = makeBaseResume({
      skills: [{ id: 'sk-1', category: 'Frontend', items: ['React', 'Next.js'], enabled: true }],
    });
    const groupedTarget = matchCanvasTarget('Frontend: React, Next.js', groupedResume);
    expect(groupedTarget?.id).toBe('skill-0-grouped');
    const groupedPatch = groupedTarget?.applyValue(groupedResume, 'UI Stack: Vue, Nuxt, Tailwind');
    expect(groupedPatch?.skills?.[0].category).toBe('UI Stack');
    expect(groupedPatch?.skills?.[0].items).toEqual(['Vue', 'Nuxt', 'Tailwind']);

    // Comma-separated list
    const commaTarget = matchCanvasTarget('React, Next.js', groupedResume);
    expect(commaTarget?.id).toBe('skill-0-all');
    const commaPatch = commaTarget?.applyValue(groupedResume, 'React, TypeScript, GraphQL');
    expect(commaPatch?.skills?.[0].items).toEqual(['React', 'TypeScript', 'GraphQL']);
  });

  it('matches section headings to ResumeSectionId & form step', () => {
    expect(matchSectionHeading('Work Experience')).toEqual({
      sectionId: 'experience',
      label: 'Experience',
      step: 'experience',
    });
    expect(matchSectionHeading('Technical Skills')).toEqual({
      sectionId: 'skills',
      label: 'Skills',
      step: 'skills',
    });
    expect(matchSectionHeading('Education')).toEqual({
      sectionId: 'education',
      label: 'Education',
      step: 'education',
    });
  });

  it('protects placeholder-only entries from deletion and supports reorder/duplicate on real entries', () => {
    const emptyResume = makeBaseResume();
    expect(deleteCanvasItemById('edu-0', emptyResume)).toBeNull();

    const populated = makeBaseResume({
      experience: [
        {
          id: 'exp-1',
          role: 'Role One',
          company: 'Co 1',
          location: 'NY',
          startDate: '2020',
          endDate: '2022',
          current: false,
          highlights: [],
        },
        {
          id: 'exp-2',
          role: 'Role Two',
          company: 'Co 2',
          location: 'SF',
          startDate: '2022',
          endDate: '2024',
          current: false,
          highlights: [],
        },
      ],
    });

    const movedUp = moveOrDuplicateCanvasItem('exp-1', populated, 'up');
    expect(movedUp?.experience?.[0].id).toBe('exp-2');

    const duplicated = moveOrDuplicateCanvasItem('exp-0', populated, 'duplicate');
    expect(duplicated?.experience).toHaveLength(3);

    const delAction = deleteCanvasItemById('exp-0', populated);
    expect(delAction).not.toBeNull();
    expect(delAction?.apply().experience).toHaveLength(1);
  });
});

describe('Canvas Editor: UI Components SSR Rendering', () => {
  it('renders CanvasStudioMode toolbar and children cleanly when enabled', () => {
    const resume = makeBaseResume();
    const html = renderToStaticMarkup(
      <CanvasStudioMode
        enabled={true}
        resume={resume}
        onChange={() => {}}
        onSwitchToSplit={() => {}}
        onOpenCheck={() => {}}
      >
        <div id="a4-resume-document">Canvas Child</div>
      </CanvasStudioMode>
    );

    expect(html).toMatch(/Issues \(|All Clear/);
    expect(html).toContain('Highlights: On');
    expect(html).toContain('Add Section');
    expect(html).toContain('Canvas Child');
  });

  it('renders CanvasAddSectionModal with Active and Inactive badges', () => {
    const resume = makeBaseResume({
      experience: [
        {
          id: 'exp-1',
          role: 'Dev',
          company: 'Acme',
          location: 'NY',
          startDate: '2022',
          endDate: '2024',
          current: false,
          highlights: ['Shipped v1'],
        },
      ],
      hiddenSections: ['education'],
    });

    const html = renderToStaticMarkup(
      <CanvasAddSectionModal
        open={true}
        resume={resume}
        afterSectionLabel="Experience"
        onClose={() => {}}
        onToggleSection={() => {}}
        onSelectCustomBlock={() => {}}
      />
    );

    expect(html).toContain('Manage &amp; Add Sections');
    expect(html).toContain('Inserting after');
    expect(html).toContain('Active');
    expect(html).toContain('Inactive');
  });

  it('renders CanvasSectionToolbar with + Add only on last block and circular + divider line', () => {
    const baseProps = {
      match: { sectionId: 'experience' as const, label: 'Experience', step: 'experience' },
      pos: { top: 200, left: 300 },
      linePos: { top: 420, left: 100, width: 480 },
      canAddBlock: true,
      canMoveUp: false,
      canMoveDown: true,
      sectionBarRef: { current: null },
      onMouseEnter: () => {},
      onMouseLeave: () => {},
      onAddItem: () => {},
      onMoveSection: () => {},
      onHideSection: () => {},
      onOpenAddSectionAfter: () => {},
    };

    const nonLastHtml = renderToStaticMarkup(
      <CanvasSectionToolbar {...baseProps} isLastBlock={false} />
    );
    expect(nonLastHtml).not.toContain('Add another experience entry');
    expect(nonLastHtml).not.toContain('Move section up');
    expect(nonLastHtml).toContain('Move section down');
    expect(nonLastHtml).toContain('Add section after Experience');

    const lastHtml = renderToStaticMarkup(
      <CanvasSectionToolbar {...baseProps} isLastBlock={true} />
    );
    expect(lastHtml).toContain('Add another experience entry');
  });

  it('matches specific section headings before broad experience or certifications rules', () => {
    expect(matchSectionHeading('Volunteer Experience')?.sectionId).toBe('volunteer');
    expect(matchSectionHeading('Leadership Experience')?.sectionId).toBe('leadership');
    expect(matchSectionHeading('Freelance Experience')?.sectionId).toBe('freelance');
    expect(matchSectionHeading('Teaching Experience')?.sectionId).toBe('teaching');
    expect(matchSectionHeading('Internship Experience')?.sectionId).toBe('internships');
    expect(matchSectionHeading('Extracurricular Activities')?.sectionId).toBe('extracurricular');
    expect(matchSectionHeading('Military Service')?.sectionId).toBe('militaryService');
    expect(matchSectionHeading('Professional Licenses')?.sectionId).toBe('licenses');
    expect(matchSectionHeading('Open Source Projects')?.sectionId).toBe('openSource');
    expect(matchSectionHeading('Work Experience')?.sectionId).toBe('experience');
    expect(matchSectionHeading('Certifications')?.sectionId).toBe('certifications');
  });

  it('targets the exact custom section when preferredCustomId is provided even with identical default text', () => {
    const resume = makeBaseResume({
      customSections: [
        {
          id: 'cs-1',
          type: 'custom_timeline',
          title: 'Key Metrics & Impact',
          items: [{ id: 'i1', title: 'Role Title', subtitle: 'Organization Name', date: '2025' }],
        },
        {
          id: 'cs-2',
          type: 'custom_timeline',
          title: 'Leadership Experience',
          items: [{ id: 'i2', title: 'Role Title', subtitle: 'Organization Name', date: '2025' }],
        },
      ],
    });

    const target = matchCanvasTarget('Role Title', resume, undefined, 'customSections', 'cs-2');
    expect(target?.id).toBe('custom-1-item-0-title');
    expect(target?.section).toBe('Leadership Experience');
  });
});
