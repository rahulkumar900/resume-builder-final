import type { EducationScoreLabel } from '@/types/resume';

/**
 * Selectable label options for Education score/GPA fields (Forms & Canvas).
 * Adding a new label here automatically updates both UI selectors.
 */
export const EDUCATION_SCORE_LABEL_OPTIONS: Array<{
  value: EducationScoreLabel;
  label: string;
  placeholder: string;
}> = [
  { value: 'GPA', label: 'GPA', placeholder: 'e.g. 3.8 / 4.0' },
  { value: 'CGPA', label: 'CGPA', placeholder: 'e.g. 8.6 / 10' },
  { value: 'Percentage', label: 'Percentage', placeholder: 'e.g. 88%' },
  { value: 'Grade', label: 'Grade', placeholder: 'e.g. A+ or First Class' },
  { value: 'Score', label: 'Score', placeholder: 'e.g. 92 / 100' },
  { value: 'none', label: 'No label', placeholder: 'e.g. Magna Cum Laude' },
];

/** Matches known education score prefixes with a required colon (e.g. "CGPA: 8.6"). */
export const EDUCATION_SCORE_PREFIX_RE =
  /^(GPA\s*\/\s*Honors|GPA|CGPA|SGPA|CPI|Percentage|Percent|Grade|Score|Marks|Honors)\s*:\s*(.+)$/i;

/** Matches known education score prefixes with an optional colon (for Canvas click matching). */
export const EDUCATION_SCORE_PREFIX_LOOSE_RE =
  /^(?:GPA(?:\s*\/\s*Honors)?|CGPA|SGPA|CPI|Percentage|Percent|Grade|Score|Marks|Honors)\s*:?\s*/i;

const HONORS_ONLY_RE =
  /^(first|second|third|distinction|merit|magna|summa|cum\s+laude|[A-F][+-]?$)/i;

/** Removes a leading known score prefix (e.g. `"CGPA: 8.6"` → `"8.6"`). */
export function stripEducationScorePrefix(value: string): string {
  const trimmed = value.trim();
  const match = trimmed.match(EDUCATION_SCORE_PREFIX_RE);
  return match ? match[2].trim() : trimmed;
}

/**
 * Infers an `EducationScoreLabel` from user-typed text (e.g. `"88%"` → `"Percentage"`,
 * `"CGPA: 8.6"` → `"CGPA"`). Returns `undefined` when no label can be inferred.
 */
export function detectEducationScoreLabel(value: string): EducationScoreLabel | undefined {
  const trimmed = value.trim();
  const match = trimmed.match(EDUCATION_SCORE_PREFIX_RE);
  if (match) {
    const key = match[1].toLowerCase().replace(/\s+/g, '');
    if (key === 'cgpa') return 'CGPA';
    if (key === 'percentage' || key === 'percent') return 'Percentage';
    if (key === 'grade') return 'Grade';
    if (key === 'score' || key === 'marks') return 'Score';
    if (key === 'gpa') return 'GPA';
    return undefined;
  }
  if (trimmed.includes('%')) return 'Percentage';
  return undefined;
}

/**
 * Formats an education score with its resolved display prefix (`GPA: `, `CGPA: `,
 * `Percentage: `, etc.) while preventing double-prefixes and preserving honors-only text.
 */
export function formatEducationScore(
  gpa?: string,
  gpaLabel?: EducationScoreLabel,
  defaultPrefix = 'GPA'
): { prefix: string; value: string; full: string } {
  const raw = (gpa || '').trim();
  if (!raw) return { prefix: '', value: '', full: '' };

  if (gpaLabel === 'none') {
    const value = stripEducationScorePrefix(raw);
    return { prefix: '', value, full: value };
  }

  if (gpaLabel) {
    const value = stripEducationScorePrefix(raw);
    const prefix = `${gpaLabel}: `;
    return { prefix, value, full: `${prefix}${value}` };
  }

  const prefixMatch = raw.match(EDUCATION_SCORE_PREFIX_RE);
  if (prefixMatch) {
    const prefix = `${prefixMatch[1]}: `;
    const value = prefixMatch[2].trim();
    return { prefix, value, full: `${prefix}${value}` };
  }

  if (raw.includes('%')) {
    const prefix = 'Percentage: ';
    return { prefix, value: raw, full: `${prefix}${raw}` };
  }

  if (HONORS_ONLY_RE.test(raw)) {
    return { prefix: '', value: raw, full: raw };
  }

  const prefix = `${defaultPrefix}: `;
  return { prefix, value: raw, full: `${prefix}${raw}` };
}
