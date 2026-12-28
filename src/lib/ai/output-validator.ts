/**
 * @file output-validator.ts
 * @description Sanitizes, deduplicates, and validates LLM/cache suggestions before
 * rendering them in the UI, plus provides section-aware offline fallback bullets.
 */

import type { AiSectionType, AiSuggestionRequest } from './types';

const BANNED_PREFIX_RE = /^(?:[•\-*]\s+|\d+[.)]\s+)/;
const HTML_TAG_RE = /<[^>]+>/g;
const MARKDOWN_BOLD_RE = /\*\*(.+?)\*\*/g;

function normalizeForCompare(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenJaccard(a: string, b: string): number {
  const sa = new Set(normalizeForCompare(a).split(' ').filter((w) => w.length > 2));
  const sb = new Set(normalizeForCompare(b).split(' ').filter((w) => w.length > 2));
  if (sa.size === 0 || sb.size === 0) return 0;
  let shared = 0;
  for (const w of sa) if (sb.has(w)) shared++;
  return shared / (sa.size + sb.size - shared);
}

/** Strips HTML tags, markdown bold markers, and stray bullet/number prefixes. */
export function cleanSuggestionText(raw: string): string {
  return raw
    .replace(HTML_TAG_RE, '')
    .replace(MARKDOWN_BOLD_RE, '$1')
    .replace(/[`*_]+$/g, '')
    .replace(BANNED_PREFIX_RE, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Cleans, deduplicates, and filters suggestions that repeat `existingContent`
 * or `siblingBullets` so every returned item stays distinct and usable.
 */
export function validateAndCleanSuggestions(
  rawSuggestions: string[],
  options: {
    section: AiSectionType;
    existingContent?: string;
    siblingBullets?: string[];
    maxCount?: number;
  }
): string[] {
  const maxCount = options.maxCount ?? (options.section === 'summary' ? 3 : 4);
  const existingNorm = options.existingContent ? normalizeForCompare(options.existingContent) : '';
  const siblings = options.siblingBullets || [];
  const results: string[] = [];

  for (const raw of rawSuggestions) {
    if (typeof raw !== 'string') continue;
    const cleaned = cleanSuggestionText(raw);
    if (cleaned.length < 12) continue;

    const norm = normalizeForCompare(cleaned);
    if (existingNorm && norm === existingNorm) continue;

    // Skip near-duplicates of already accepted suggestions
    if (results.some((prev) => tokenJaccard(prev, cleaned) >= 0.78)) continue;

    // Skip bullets that closely repeat sibling bullets already in this entry
    if (siblings.some((sib) => tokenJaccard(sib, cleaned) >= 0.72)) continue;

    results.push(cleaned);
    if (results.length >= maxCount) break;
  }

  return results;
}

/**
 * Section-accurate offline fallback suggestions used only when the LLM API is unavailable.
 * Keeps every section inside its real domain (no corporate SaaS bullets in Education/Volunteer).
 */
export function getSectionFallbackSuggestions(request: AiSuggestionRequest): string[] {
  const role = request.targetRole || 'your target role';
  const org = request.organization || request.company || 'the organization';
  const proj = request.projectName || 'this project';

  switch (request.section) {
    case 'education':
      return [
        `Completed relevant coursework aligned with ${role}, maintaining strong academic standing.`,
        `Delivered a capstone project at ${org} applying core theory to a practical real-world problem.`,
        `Earned recognition on the Dean's List / Honors roll for consistent academic performance.`,
      ];
    case 'volunteer':
      return [
        `Coordinated community outreach and volunteer scheduling with ${org}, supporting [N] participants.`,
        `Assisted in organizing local events and workshops, helping improve turnout by [X%].`,
      ];
    case 'leadership':
    case 'extracurricular':
      return [
        `Led a team of [N] members at ${org} to plan and execute key events on schedule.`,
        `Collaborated with peers to introduce structured workflows that improved member participation.`,
      ];
    case 'award':
    case 'achievement':
      return [
        `Recognized by ${org} for standout contribution related to ${role}.`,
        `Selected among [N] peers/candidates for measurable impact and consistent execution.`,
      ];
    case 'certification':
    case 'course':
      return [
        `Verified practical foundations in core ${role} workflows, tools, and best practices.`,
        `Completed hands-on assignments covering real-world scenarios and quality standards.`,
      ];
    case 'research':
    case 'publication':
      return [
        `Investigated core challenges relevant to ${role} at ${org} using structured methodology and evaluation.`,
        `Documented findings clearly with reproducible results and practical recommendations.`,
      ];
    case 'teaching':
      return [
        `Planned and delivered structured lessons at ${org}, improving student participation and assessment readiness.`,
        `Tracked individual learner progress and ran targeted revision sessions for [N] students.`,
      ];
    case 'declaration':
      return [
        'I hereby declare that the information provided above is accurate and true to the best of my knowledge.',
      ];
    case 'project':
    case 'openSource':
      return [
        `Built ${proj} using ${request.technologies?.join(', ') || 'modern tools'}, focusing on clean structure and usability.`,
        `Improved reliability and load speed in ${proj} by [X%] through profiling and refactoring.`,
      ];
    case 'summary':
      return [
        `${role} with hands-on experience delivering reliable, well-structured work. Skilled in solving practical problems, collaborating across teams, and turning goals into measurable outcomes.`,
        `Focused ${role} bringing strong foundational knowledge and real-world project delivery. Committed to clear communication, quality execution, and continuous improvement.`,
      ];
    default:
      return [
        `Delivered key ${role} responsibilities at ${org}, streamlining workflows and cutting turnaround time by [X%].`,
        `Collaborated across teams at ${org} to ship reliable outcomes supporting [N] users or stakeholders.`,
      ];
  }
}
