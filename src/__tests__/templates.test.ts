import { describe, it, expect } from 'vitest';
import {
  getTemplateLayout,
  getTemplateSidebarPosition,
  getDefaultSectionOrder,
  migrateSectionOrder,
  getDefaultColumnForSection,
  getResolvedTemplateSectionOrder,
  TEMPLATES,
} from '@/lib/templates';
import { SectionOrderConfig, ResumeData } from '@/types/resume';

describe('Templates & Section Order Migration (Open/Closed & Liskov Principles)', () => {
  describe('getTemplateLayout', () => {
    it('should correctly identify single-column templates', () => {
      expect(getTemplateLayout('ribbon')).toBe('single');
      expect(getTemplateLayout('modern')).toBe('single');
      expect(getTemplateLayout('monogram')).toBe('single');
      expect(getTemplateLayout('label')).toBe('single');
      expect(getTemplateLayout('ats')).toBe('single');
    });

    it('should correctly identify double-column templates', () => {
      expect(getTemplateLayout('side')).toBe('double');
      expect(getTemplateLayout('aurora')).toBe('double');
      expect(getTemplateLayout('bento')).toBe('double');
      expect(getTemplateLayout('dark')).toBe('double');
    });

    it('should fallback safely to single column for invalid template ids', () => {
      expect(getTemplateLayout('non-existent-template' as any)).toBe('single');
    });
  });

  describe('getTemplateSidebarPosition', () => {
    it('should identify templates with right sidebar', () => {
      expect(getTemplateSidebarPosition('right')).toBe('right');
      expect(getTemplateSidebarPosition('duo')).toBe('right');
      expect(getTemplateSidebarPosition('bento')).toBe('right');
      expect(getTemplateSidebarPosition('aurora')).toBe('right');
    });

    it('should identify templates with left sidebar', () => {
      expect(getTemplateSidebarPosition('side')).toBe('left');
      expect(getTemplateSidebarPosition('dark')).toBe('left');
      expect(getTemplateSidebarPosition('exec')).toBe('left');
    });

    it('should default to left sidebar for templates without explicit position', () => {
      expect(getTemplateSidebarPosition('ats')).toBe('left');
    });
  });

  describe('getDefaultColumnForSection', () => {
    it('should place skills and certifications in sidebar by default for double-column layouts', () => {
      expect(getDefaultColumnForSection('skills', 'side')).toBe('sidebar');
      expect(getDefaultColumnForSection('certifications', 'side')).toBe('sidebar');
      expect(getDefaultColumnForSection('languages', 'side')).toBe('sidebar');
    });

    it('should place narrative experience and projects in main column', () => {
      expect(getDefaultColumnForSection('experience', 'side')).toBe('main');
      expect(getDefaultColumnForSection('projects', 'side')).toBe('main');
    });
  });

  describe('migrateSectionOrder', () => {
    it('should return valid defaults when previous order was empty or undefined', () => {
      const order = migrateSectionOrder(undefined, 'ribbon');
      expect(order.singleColumn).toBeDefined();
      expect(order.singleColumn!.length).toBeGreaterThan(0);
      expect(order.singleColumn).toContain('experience');
    });

    it('should preserve active sections when migrating from double to single column', () => {
      const doubleOrder: SectionOrderConfig = {
        mainColumn: ['summary', 'experience', 'projects'],
        sidebarColumn: ['skills', 'education', 'certifications'],
      };

      const singleMigrated = migrateSectionOrder(doubleOrder, 'ribbon');
      expect(singleMigrated.singleColumn).toBeDefined();
      expect(singleMigrated.singleColumn).toContain('summary');
      expect(singleMigrated.singleColumn).toContain('experience');
      expect(singleMigrated.singleColumn).toContain('projects');
      expect(singleMigrated.singleColumn).toContain('skills');
      expect(singleMigrated.singleColumn).toContain('education');
      expect(singleMigrated.singleColumn).toContain('certifications');
    });

    it('should distribute sections into main and sidebar when migrating from single to double column', () => {
      const singleOrder: SectionOrderConfig = {
        singleColumn: ['summary', 'experience', 'skills', 'education', 'certifications', 'projects'],
      };

      const doubleMigrated = migrateSectionOrder(singleOrder, 'side');
      expect(doubleMigrated.mainColumn).toBeDefined();
      expect(doubleMigrated.sidebarColumn).toBeDefined();

      // Experience should end up in mainColumn
      expect(doubleMigrated.mainColumn).toContain('experience');

      // Skills should end up in sidebarColumn
      expect(doubleMigrated.sidebarColumn).toContain('skills');
    });

    it('should guarantee populated customSections are included in resolved columns even if omitted from sectionOrder', () => {
      const mockResumeData = {
        templateId: 'aurora' as const,
        personalInfo: {
          fullName: 'Test User',
          jobTitle: 'Developer',
          email: 'test@example.com',
          phone: '1234567890',
          location: 'City',
          summary: 'Summary text',
        },
        experience: [
          {
            id: 'exp-1',
            role: 'Dev',
            company: 'Acme',
            location: 'City',
            startDate: '2020',
            endDate: '',
            current: true,
            highlights: ['Built apps'],
          },
        ],
        customSections: [
          {
            id: 'custom-1',
            title: 'Technical Toolsets & Domains',
            type: 'custom_tags' as const,
            items: [{ id: 'item-1', title: 'Methodologies', description: 'Agile, Scrum', items: ['Agile', 'Scrum'] }],
          },
        ],
        // sectionOrder omitted customSections
        sectionOrder: {
          mainColumn: ['summary', 'experience'],
          sidebarColumn: ['skills'],
        },
      } as unknown as ResumeData;

      const resolvedDouble = getResolvedTemplateSectionOrder('aurora', mockResumeData);
      expect(
        resolvedDouble.mainColumn?.includes('customSections') ||
        resolvedDouble.sidebarColumn?.includes('customSections')
      ).toBe(true);

      const resolvedSingle = getResolvedTemplateSectionOrder('modern', mockResumeData);
      expect(resolvedSingle.singleColumn?.includes('customSections')).toBe(true);

      const resolvedVertical = getResolvedTemplateSectionOrder('label', mockResumeData);
      expect(resolvedVertical.singleColumn?.includes('customSections')).toBe(true);

      // Verify that inactive sections are NOT forcefully resurrected
      expect(resolvedDouble.mainColumn?.includes('certifications')).toBe(false);
      expect(resolvedDouble.sidebarColumn?.includes('certifications')).toBe(false);

      // Verify strict preservation of user configured order with gracefully appended customSections
      expect(resolvedDouble.mainColumn).toEqual(['summary', 'experience', 'customSections']);
      expect(resolvedDouble.sidebarColumn).toEqual(['skills']);
    });
  });

  describe('Template Registry Contract Consistency', () => {
    it('should register all templates with non-empty names and valid layouts', () => {
      expect(TEMPLATES.length).toBe(21);
      TEMPLATES.forEach((tpl) => {
        expect(tpl.id).toBeTruthy();
        expect(tpl.name).toBeTruthy();
        expect(['single', 'double']).toContain(tpl.layout);
      });
    });
  });
});
