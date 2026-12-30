/**
 * @file context-builder.ts
 * @description Single source of truth for validating target job roles and building
 * rich, section-accurate `AiSuggestionRequest` payloads from `ResumeData`.
 */

import type { ResumeData } from '@/types/resume';
import type { AiMode, AiSectionType, AiSuggestionRequest, AiTone, SeniorityLevel } from './types';

const PLACEHOLDER_ROLES = new Set([
  'professional',
  'target job title',
  'the role you are applying for?',
  'role title',
  'job title',
  'title',
  'your role',
  'position',
  'position title',
  'project role',
  'role / position',
]);

/**
 * Returns true only when `role` is a meaningful, user-entered job role
 * (not blank, too short, or a canvas placeholder label).
 */
export function isValidJobRole(role?: string | null): boolean {
  if (!role) return false;
  const cleaned = role.replace(/\s+/g, ' ').trim();
  if (cleaned.length < 2) return false;
  if (PLACEHOLDER_ROLES.has(cleaned.toLowerCase())) return false;
  return true;
}

/**
 * Resolves the active job role strictly from the resume header `personalInfo.jobTitle`.
 * Never falls back to a generic placeholder like `'Professional'`, and requires the user
 * to fill in their Job Title before generating AI suggestions.
 */
export function resolveTargetRole(resume: ResumeData): string {
  const headerRole = resume.personalInfo?.jobTitle;
  return isValidJobRole(headerRole) ? headerRole!.trim() : '';
}

/** Infers approximate seniority level from title keywords or experience entry count. */
export function inferSeniorityFromResume(resume: ResumeData): SeniorityLevel {
  const title = (resume.personalInfo?.jobTitle || '').toLowerCase();
  if (/\b(lead|staff|principal|architect|director|vp|head|chief|cto|manager)\b/.test(title)) {
    return 'lead';
  }
  if (/\b(senior|sr\.?|iii|iv)\b/.test(title)) return 'senior';
  if (/\b(intern|fresher|junior|jr\.?|trainee|graduate|student|entry)\b/.test(title)) {
    return 'entry';
  }
  const expCount = (resume.experience || []).length;
  if (expCount === 0) return 'entry';
  if (expCount >= 4) return 'senior';
  return 'mid';
}

/** Collects a deduplicated list of skills from the resume to ground AI suggestions. */
export function collectResumeSkills(resume: ResumeData, limit = 18): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const cat of resume.skills || []) {
    if (cat.enabled === false) continue;
    for (const item of cat.items || []) {
      const clean = (item || '').trim();
      const key = clean.toLowerCase();
      if (!clean || seen.has(key)) continue;
      seen.add(key);
      out.push(clean);
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/** Removes HTML tags and collapses whitespace for plain-text LLM context. */
export function stripHtmlToText(value?: string): string {
  if (!value) return '';
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface BuildCanvasAiRequestInput {
  resume: ResumeData;
  section: AiSectionType;
  entryTitle?: string;
  organization?: string;
  company?: string;
  projectName?: string;
  dates?: string;
  technologies?: string[];
  siblingBullets?: string[];
  customSectionType?: string;
  existingContent?: string;
  tone?: AiTone;
  mode?: AiMode;
  targetRoleOverride?: string;
  forceFresh?: boolean;
  userFocusPrompt?: string;
}

/**
 * Builds a complete, normalized `AiSuggestionRequest` for both Canvas and Form callers.
 */
export function buildAiRequestFromContext(input: BuildCanvasAiRequestInput): AiSuggestionRequest {
  const cleanedExisting = stripHtmlToText(input.existingContent);
  const mode: AiMode = input.mode ?? (cleanedExisting ? 'rewrite' : 'generate');
  const targetRole = isValidJobRole(input.targetRoleOverride)
    ? input.targetRoleOverride!.trim()
    : resolveTargetRole(input.resume);

  const siblings = (input.siblingBullets || [])
    .map((b) => stripHtmlToText(b))
    .filter((b) => b.length > 0 && b !== cleanedExisting)
    .slice(0, 8);

  return {
    section: input.section,
    mode,
    targetRole,
    entryTitle: input.entryTitle?.trim() || undefined,
    organization: (input.organization || input.company)?.trim() || undefined,
    company: (input.company || input.organization)?.trim() || undefined,
    projectName: input.projectName?.trim() || undefined,
    dates: input.dates?.trim() || undefined,
    technologies: input.technologies?.filter(Boolean),
    siblingBullets: siblings.length > 0 ? siblings : undefined,
    resumeSkills: collectResumeSkills(input.resume),
    customSectionType: input.customSectionType,
    seniorityLevel: inferSeniorityFromResume(input.resume),
    tone: input.tone || 'metrics',
    existingContent: cleanedExisting || undefined,
    userFocusPrompt: input.userFocusPrompt?.trim() || undefined,
    forceFresh: Boolean(input.forceFresh) || mode === 'rewrite' || Boolean(input.userFocusPrompt?.trim()),
  };
}
