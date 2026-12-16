import { ResumeData, ResumeSectionId } from '@/types/resume';

export interface CanvasAiContext {
  section: 'experience' | 'summary' | 'project' | 'skills';
  company?: string;
  projectName?: string;
}

export interface CanvasEditTarget {
  id: string;
  section: string;
  label: string;
  value: string;
  multiline: boolean;
  placeholder?: string;
  applyValue: (resume: ResumeData, nextValue: string) => Partial<ResumeData>;
  onAddBullet?: (resume: ResumeData) => Partial<ResumeData>;
  onDeleteBullet?: (resume: ResumeData) => Partial<ResumeData>;
  quickSectionStep?: string;
  aiContext?: CanvasAiContext;
  /** True only for accomplishment bullets (Experience, Projects, Internships) that benefit from metrics */
  isHighlightBullet?: boolean;
  /** True for professional summary text */
  isSummary?: boolean;
  /** True for emails, URLs, phones, dates, GPA where dictionary spell-check should not run */
  skipSpellCheck?: boolean;
  /** True when clicked element was an <a href> whose visible label differs from the URL value */
  isHrefLabel?: boolean;
}

export interface SectionHeadingMatch {
  sectionId: ResumeSectionId;
  label: string;
  step: string;
}
