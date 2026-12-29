import { ResumeSectionId } from '@/types/resume';
import { normalize } from './textUtils';
import { SectionHeadingMatch } from './types';

interface HeadingRule {
  keywords: string[];
  sectionId: ResumeSectionId;
  label: string;
  step: string;
}

/**
 * Specific section rules MUST appear before broader rules (like 'experience' or 'summary')
 * so headings such as "Volunteer Experience" or "Leadership Experience" never mis-route
 * to Work Experience.
 */
const SECTION_HEADING_RULES: HeadingRule[] = [
  { keywords: ['volunteer'], sectionId: 'volunteer', label: 'Volunteer', step: 'volunteer' },
  { keywords: ['leadership'], sectionId: 'leadership', label: 'Leadership', step: 'leadership' },
  { keywords: ['intern'], sectionId: 'internships', label: 'Internships', step: 'internships' },
  { keywords: ['freelance'], sectionId: 'freelance', label: 'Freelance', step: 'freelance' },
  { keywords: ['teaching', 'mentorship'], sectionId: 'teaching', label: 'Teaching', step: 'teaching' },
  { keywords: ['extracurricular'], sectionId: 'extracurricular', label: 'Extracurricular', step: 'extracurricular' },
  { keywords: ['military'], sectionId: 'militaryService', label: 'Military Service', step: 'militaryService' },
  { keywords: ['license'], sectionId: 'licenses', label: 'Licenses', step: 'licenses' },
  { keywords: ['certif'], sectionId: 'certifications', label: 'Certifications', step: 'certifications' },
  { keywords: ['open source'], sectionId: 'openSource', label: 'Open Source', step: 'openSource' },
  { keywords: ['professional link'], sectionId: 'professionalLinks', label: 'Professional Links', step: 'professionalLinks' },
  { keywords: ['social'], sectionId: 'socialLinks', label: 'Social Profiles', step: 'socialLinks' },
  { keywords: ['test score', 'scores'], sectionId: 'testScores', label: 'Test Scores', step: 'testScores' },
  { keywords: ['conference', 'seminar'], sectionId: 'conferences', label: 'Conferences', step: 'conferences' },
  { keywords: ['publication'], sectionId: 'publications', label: 'Publications', step: 'publications' },
  { keywords: ['research'], sectionId: 'research', label: 'Research', step: 'research' },
  { keywords: ['patent'], sectionId: 'patents', label: 'Patents', step: 'patents' },
  { keywords: ['speaking', 'talks'], sectionId: 'speaking', label: 'Speaking', step: 'speaking' },
  { keywords: ['organization', 'membership'], sectionId: 'organizations', label: 'Organizations', step: 'organizations' },
  { keywords: ['interest', 'hobbies'], sectionId: 'interests', label: 'Interests', step: 'interests' },
  { keywords: ['award', 'honor'], sectionId: 'awards', label: 'Awards', step: 'awards' },
  { keywords: ['achievement', 'accomplishment'], sectionId: 'achievements', label: 'Achievements', step: 'achievements' },
  { keywords: ['course'], sectionId: 'courses', label: 'Courses', step: 'courses' },
  { keywords: ['language'], sectionId: 'languages', label: 'Languages', step: 'languages' },
  { keywords: ['portfolio'], sectionId: 'portfolio', label: 'Portfolio', step: 'portfolio' },
  { keywords: ['reference'], sectionId: 'references', label: 'References', step: 'references' },
  { keywords: ['declaration'], sectionId: 'declaration', label: 'Declaration', step: 'declaration' },
  { keywords: ['education', 'academic'], sectionId: 'education', label: 'Education', step: 'education' },
  { keywords: ['project'], sectionId: 'projects', label: 'Projects', step: 'projects' },
  { keywords: ['skill', 'competenc', 'expertise'], sectionId: 'skills', label: 'Skills', step: 'skills' },
  { keywords: ['summary', 'profile', 'objective', 'about'], sectionId: 'summary', label: 'Summary', step: 'personal' },
  { keywords: ['experience', 'employment', 'work history'], sectionId: 'experience', label: 'Experience', step: 'experience' },
];

/**
 * Maps common rendered section heading text to its ResumeSectionId & form step.
 */
export function matchSectionHeading(clickedTextRaw: string): SectionHeadingMatch | null {
  const lower = normalize(clickedTextRaw).toLowerCase();
  if (!lower || lower.length > 42) return null;

  for (const rule of SECTION_HEADING_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return {
        sectionId: rule.sectionId,
        label: rule.label,
        step: rule.step,
      };
    }
  }
  return null;
}
