/**
 * @fileoverview Template Column Contracts & Layout Allocations
 * @description Defines section distributions and column placements for all 21 templates.
 */

import { ResumeSectionId, TemplateId } from '@/types/resume';
import { TemplateColumnContract } from './sections';

const STANDARD_SINGLE_ALL_SECTIONS: ResumeSectionId[] = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'awards',
  'languages',
  'volunteer',
  'internships',
  'freelance',
  'leadership',
  'teaching',
  'militaryService',
  'extracurricular',
  'research',
  'publications',
  'conferences',
  'patents',
  'openSource',
  'speaking',
  'portfolio',
  'courses',
  'licenses',
  'organizations',
  'testScores',
  'interests',
  'references',
  'professionalLinks',
  'socialLinks',
  'customSections',
  'declaration',
];

const STANDARD_TWO_COL_MAIN_SECTIONS: ResumeSectionId[] = [
  'summary',
  'experience',
  'education',
  'projects',
  'volunteer',
  'internships',
  'freelance',
  'leadership',
  'teaching',
  'militaryService',
  'extracurricular',
  'research',
  'publications',
  'conferences',
  'patents',
  'openSource',
  'speaking',
  'portfolio',
  'customSections',
  'declaration',
];

const STANDARD_TWO_COL_SIDEBAR_SECTIONS: ResumeSectionId[] = [
  'skills',
  'certifications',
  'languages',
  'awards',
  'achievements',
  'courses',
  'licenses',
  'organizations',
  'testScores',
  'interests',
  'references',
  'professionalLinks',
  'socialLinks',
];

const makeSingle = (summaryPlacement: 'main' | 'headerBanner' = 'main'): TemplateColumnContract => ({
  mainFraction: 1,
  sidebarFraction: 0,
  summaryPlacement,
  mainSections: STANDARD_SINGLE_ALL_SECTIONS,
  sidebarSections: [],
});

const makeDouble = (
  sidebarPosition: 'left' | 'right',
  summaryPlacement: 'main' | 'sidebar' | 'headerBanner' = 'main',
  sidebarFraction: number = 0.34
): TemplateColumnContract => ({
  sidebarPosition,
  mainFraction: Number((1 - sidebarFraction).toFixed(2)),
  sidebarFraction,
  summaryPlacement,
  mainSections: STANDARD_TWO_COL_MAIN_SECTIONS,
  sidebarSections: STANDARD_TWO_COL_SIDEBAR_SECTIONS,
});

export const TEMPLATE_COLUMN_CONTRACTS: Record<TemplateId, TemplateColumnContract> = {
  classic: makeSingle('main'),
  modern: makeSingle('main'),
  side: makeDouble('left', 'main', 0.32),
  ats: makeSingle('main'),
  elegant: makeSingle('main'),
  banner: makeSingle('main'),
  timeline: makeSingle('main'),
  dark: makeDouble('left', 'main', 0.32),
  right: makeDouble('right', 'main', 0.32),
  bars: makeSingle('main'),
  exec: makeDouble('left', 'main', 0.30),
  duo: makeDouble('right', 'main', 0.36),
  profile: makeDouble('left', 'main', 0.33),
  label: makeSingle('main'),
  split: makeSingle('main'),
  bento: makeDouble('right', 'main', 0.38),
  nova: makeDouble('left', 'main', 0.31),
  aurora: makeDouble('right', 'main', 0.31),
  monogram: makeSingle('main'),
  ribbon: makeSingle('main'),
  obsidian: makeDouble('left', 'main', 0.31),
  colorblock: makeSingle('main'),
  metro: makeSingle('main'),
  stamp: makeSingle('main'),
  swiss: makeSingle('main'),
  signature: makeDouble('left', 'main', 0.31),
  concordance: makeSingle('main'),
};
