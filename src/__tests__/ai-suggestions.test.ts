import { describe, expect, it } from 'vitest';
import type { ResumeData } from '@/types/resume';
import {
  buildAiRequestFromContext,
  inferSeniorityFromResume,
  isValidJobRole,
  resolveTargetRole,
} from '@/lib/ai/context-builder';
import { buildSectionPrompt, SECTION_PROMPT_STRATEGIES } from '@/lib/ai/prompt-registry';
import {
  cleanSuggestionText,
  getSectionFallbackSuggestions,
  validateAndCleanSuggestions,
} from '@/lib/ai/output-validator';
import type { AiSectionType } from '@/lib/ai/types';

const sampleResume: ResumeData = {
  id: 'res-test',
  title: 'Test Resume',
  status: 'draft',
  updatedAt: '2026-12-28',
  templateId: 'classic',
  themeColor: '#10b981',
  fontFamily: 'inter',
  personalInfo: {
    fullName: 'Aarav Rao',
    email: 'aarav@example.com',
    phone: '9999999999',
    location: 'Bengaluru',
    jobTitle: 'Senior Frontend Engineer',
    summary: '',
  },
  experience: [
    {
      id: 'exp-1',
      role: 'Frontend Lead',
      company: 'Acme Pay',
      location: 'Bengaluru',
      startDate: 'Jan 2022',
      endDate: 'Present',
      current: true,
      highlights: ['Reduced bundle size by 42% using code splitting.'],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.Tech Computer Science',
      school: 'NIT Surathkal',
      location: 'Surathkal',
      graduationDate: '2020',
    },
  ],
  skills: [
    { id: 'sk-1', category: 'Core', items: ['React', 'TypeScript', 'Next.js'] },
  ],
  projects: [],
  certifications: [],
  languages: [],
};

describe('isValidJobRole & resolveTargetRole', () => {
  it('rejects empty, short, and placeholder job roles', () => {
    expect(isValidJobRole('')).toBe(false);
    expect(isValidJobRole('   ')).toBe(false);
    expect(isValidJobRole('A')).toBe(false);
    expect(isValidJobRole('Professional')).toBe(false);
    expect(isValidJobRole('Target Job Title')).toBe(false);
    expect(isValidJobRole('Role Title')).toBe(false);
  });

  it('accepts real job roles', () => {
    expect(isValidJobRole('Senior Frontend Engineer')).toBe(true);
    expect(isValidJobRole('PGT Physics Teacher')).toBe(true);
  });

  it('returns empty string when no real job role exists (never falls back to Professional)', () => {
    const emptyRoleResume: ResumeData = {
      ...sampleResume,
      personalInfo: { ...sampleResume.personalInfo, jobTitle: '' },
    };
    expect(resolveTargetRole(emptyRoleResume)).toBe('');
  });
});

describe('buildAiRequestFromContext', () => {
  it('builds grounded rewrite context with skills and filtered sibling bullets', () => {
    const req = buildAiRequestFromContext({
      resume: sampleResume,
      section: 'experience',
      entryTitle: 'Frontend Lead',
      company: 'Acme Pay',
      dates: 'Jan 2022 – Present',
      existingContent: '<p>worked on dashboard speed</p>',
      siblingBullets: [
        'Reduced bundle size by 42% using code splitting.',
        'worked on dashboard speed',
      ],
      tone: 'metrics',
    });

    expect(req.mode).toBe('rewrite');
    expect(req.forceFresh).toBe(true);
    expect(req.targetRole).toBe('Senior Frontend Engineer');
    expect(req.existingContent).toBe('worked on dashboard speed');
    expect(req.siblingBullets).toEqual(['Reduced bundle size by 42% using code splitting.']);
    expect(req.resumeSkills).toEqual(['React', 'TypeScript', 'Next.js']);
    expect(req.seniorityLevel).toBe('senior');
  });

  it('infers seniority level accurately', () => {
    expect(inferSeniorityFromResume(sampleResume)).toBe('senior');
    expect(
      inferSeniorityFromResume({
        ...sampleResume,
        personalInfo: { ...sampleResume.personalInfo, jobTitle: 'Software Engineering Intern' },
      })
    ).toBe('entry');
  });
});

describe('buildSectionPrompt', () => {
  it('has a dedicated strategy for every supported section type', () => {
    const allSections: AiSectionType[] = [
      'summary', 'experience', 'education', 'skills', 'project',
      'internship', 'volunteer', 'leadership', 'freelance', 'teaching',
      'extracurricular', 'military', 'research', 'publication', 'award',
      'achievement', 'certification', 'course', 'patent', 'conference',
      'speaking', 'openSource', 'declaration', 'custom',
    ];
    for (const sec of allSections) {
      expect(SECTION_PROMPT_STRATEGIES[sec]).toBeDefined();
      const prompt = buildSectionPrompt({
        section: sec,
        targetRole: 'Data Analyst',
        entryTitle: 'Sample Entry',
        organization: 'Sample Org',
        existingContent: sec === 'skills' ? undefined : 'Built weekly report automation saving 5 hours.',
        mode: sec === 'skills' ? 'generate' : 'rewrite',
      });
      expect(prompt).toContain(`Section: ${sec}`);
      expect(prompt).toContain('Target job role: Data Analyst');
      if (sec !== 'skills') {
        expect(prompt).toContain('Existing text to improve:');
        expect(prompt).toContain('NEVER fabricate new percentages');
      }
    }
  });
});

describe('validateAndCleanSuggestions', () => {
  it('strips HTML, markdown bold, and leading bullets', () => {
    expect(cleanSuggestionText('• <strong>Built</strong> **API** endpoint')).toBe(
      'Built API endpoint'
    );
  });

  it('removes exact existing text and near-duplicate sibling bullets', () => {
    const cleaned = validateAndCleanSuggestions(
      [
        'Reduced bundle size by 42% using code splitting.',
        'Reduced bundle size by 42 percent using code splitting',
        'Improved checkout conversion by 18% after streamlining form validation.',
        '• Improved checkout conversion by 18% after streamlining form validation.',
      ],
      {
        section: 'experience',
        existingContent: 'Reduced bundle size by 42% using code splitting.',
        siblingBullets: ['Reduced bundle size by 42% using code splitting.'],
      }
    );
    expect(cleaned).toEqual([
      'Improved checkout conversion by 18% after streamlining form validation.',
    ]);
  });

  it('returns domain-specific fallbacks for Education and Volunteer', () => {
    const edu = getSectionFallbackSuggestions({
      section: 'education',
      targetRole: 'Physics Teacher',
      organization: 'Delhi University',
    });
    expect(edu.join(' ')).toMatch(/coursework|capstone|Dean/i);

    const vol = getSectionFallbackSuggestions({
      section: 'volunteer',
      targetRole: 'Software Engineer',
      organization: 'Local NGO',
    });
    expect(vol.join(' ')).toMatch(/community|outreach|events/i);
  });
});
