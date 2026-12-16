import { ResumeSectionId } from '@/types/resume';
import { normalize } from './textUtils';
import { SectionHeadingMatch } from './types';

interface HeadingRule {
  keywords: string[];
  sectionId: ResumeSectionId;
  label: string;
  step: string;
}

const SECTION_HEADING_RULES: HeadingRule[] = [
  { keywords: ['summary', 'profile', 'objective', 'about'], sectionId: 'summary', label: 'Summary', step: 'personal' },
  { keywords: ['experience', 'employment', 'work history'], sectionId: 'experience', label: 'Experience', step: 'experience' },
  { keywords: ['education', 'academic'], sectionId: 'education', label: 'Education', step: 'education' },
  { keywords: ['project'], sectionId: 'projects', label: 'Projects', step: 'projects' },
  { keywords: ['skill', 'competenc', 'expertise'], sectionId: 'skills', label: 'Skills', step: 'skills' },
  { keywords: ['certif', 'license'], sectionId: 'certifications', label: 'Certifications', step: 'certifications' },
  { keywords: ['intern'], sectionId: 'internships', label: 'Internships', step: 'internships' },
  { keywords: ['language'], sectionId: 'languages', label: 'Languages', step: 'languages' },
  { keywords: ['award', 'honor'], sectionId: 'awards', label: 'Awards', step: 'awards' },
  { keywords: ['achievement', 'accomplishment'], sectionId: 'achievements', label: 'Achievements', step: 'achievements' },
  { keywords: ['volunteer'], sectionId: 'volunteer', label: 'Volunteer', step: 'volunteer' },
  { keywords: ['leadership'], sectionId: 'leadership', label: 'Leadership', step: 'leadership' },
  { keywords: ['course'], sectionId: 'courses', label: 'Courses', step: 'courses' },
  { keywords: ['publication'], sectionId: 'publications', label: 'Publications', step: 'publications' },
  { keywords: ['research'], sectionId: 'research', label: 'Research', step: 'research' },
  { keywords: ['declaration'], sectionId: 'declaration', label: 'Declaration', step: 'declaration' },
  { keywords: ['military'], sectionId: 'militaryService', label: 'Military Service', step: 'militaryService' },
  { keywords: ['conference', 'seminar'], sectionId: 'conferences', label: 'Conferences', step: 'conferences' },
  { keywords: ['patent'], sectionId: 'patents', label: 'Patents', step: 'patents' },
  { keywords: ['organization', 'membership'], sectionId: 'organizations', label: 'Organizations', step: 'organizations' },
  { keywords: ['interest', 'hobbies'], sectionId: 'interests', label: 'Interests', step: 'interests' },
  { keywords: ['test score', 'scores'], sectionId: 'testScores', label: 'Test Scores', step: 'testScores' },
  { keywords: ['professional link'], sectionId: 'professionalLinks', label: 'Professional Links', step: 'professionalLinks' },
  { keywords: ['social'], sectionId: 'socialLinks', label: 'Social Profiles', step: 'socialLinks' },
  { keywords: ['portfolio'], sectionId: 'portfolio', label: 'Portfolio', step: 'portfolio' },
  { keywords: ['open source'], sectionId: 'openSource', label: 'Open Source', step: 'openSource' },
  { keywords: ['speaking', 'talks'], sectionId: 'speaking', label: 'Speaking', step: 'speaking' },
  { keywords: ['freelance'], sectionId: 'freelance', label: 'Freelance', step: 'freelance' },
  { keywords: ['teaching', 'mentorship'], sectionId: 'teaching', label: 'Teaching', step: 'teaching' },
  { keywords: ['extracurricular'], sectionId: 'extracurricular', label: 'Extracurricular', step: 'extracurricular' },
  { keywords: ['reference'], sectionId: 'references', label: 'References', step: 'references' },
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
