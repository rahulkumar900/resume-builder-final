import React from 'react';
import { ResumeData, TemplateId } from '@/types/resume';
import { UnifiedResumeTemplate } from '@/components/resume-templates/UnifiedResumeTemplate';

export const TEMPLATE_COMPONENTS: Record<TemplateId, React.ComponentType<{ data: ResumeData }>> = {
  classic: UnifiedResumeTemplate,
  modern: UnifiedResumeTemplate,
  side: UnifiedResumeTemplate,
  ats: UnifiedResumeTemplate,
  elegant: UnifiedResumeTemplate,
  banner: UnifiedResumeTemplate,
  timeline: UnifiedResumeTemplate,
  dark: UnifiedResumeTemplate,
  right: UnifiedResumeTemplate,
  bars: UnifiedResumeTemplate,
  exec: UnifiedResumeTemplate,
  duo: UnifiedResumeTemplate,
  profile: UnifiedResumeTemplate,
  label: UnifiedResumeTemplate,
  split: UnifiedResumeTemplate,
  bento: UnifiedResumeTemplate,
  nova: UnifiedResumeTemplate,
  aurora: UnifiedResumeTemplate,
  monogram: UnifiedResumeTemplate,
  ribbon: UnifiedResumeTemplate,
  obsidian: UnifiedResumeTemplate,
  colorblock: UnifiedResumeTemplate,
  metro: UnifiedResumeTemplate,
  stamp: UnifiedResumeTemplate,
  swiss: UnifiedResumeTemplate,
  signature: UnifiedResumeTemplate,
  concordance: UnifiedResumeTemplate,
};

export const getTemplateComponent = (
  templateId?: TemplateId | string
): React.ComponentType<{ data: ResumeData }> => {
  if (templateId && templateId in TEMPLATE_COMPONENTS) {
    return TEMPLATE_COMPONENTS[templateId as TemplateId];
  }
  return UnifiedResumeTemplate;
};
