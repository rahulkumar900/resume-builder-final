/**
 * Pure lookup helpers mapping skill/language proficiency labels to
 * numeric bar percentages (0-100) and 5-dot ratings (1-5).
 *
 * Adding a new label only requires extending the map below (Open/Closed Principle).
 */
const LEVEL_PERCENT_MAP: Record<string, number> = {
  Expert: 95,
  Native: 95,
  'Native / Bilingual': 95,
  Advanced: 82,
  Fluent: 82,
  Proficient: 82,
  Intermediate: 65,
  'Professional Working': 65,
  Elementary: 45,
  'Limited Working': 45,
  Basic: 45,
  Beginner: 30,
};

const LEVEL_DOTS_MAP: Record<string, number> = {
  Expert: 5,
  Native: 5,
  'Native / Bilingual': 5,
  Advanced: 4,
  Fluent: 4,
  Proficient: 4,
  Intermediate: 3,
  'Professional Working': 3,
  Elementary: 2,
  'Limited Working': 2,
  Basic: 2,
  Beginner: 1,
};

const DEFAULT_PERCENT = 85;
const DEFAULT_DOTS = 4;

/** Returns a 0–100 bar width percentage for a proficiency label. */
export function getLevelPercent(level?: string): number {
  if (!level) return DEFAULT_PERCENT;
  return LEVEL_PERCENT_MAP[level] ?? DEFAULT_PERCENT;
}

/** Returns a 1–5 dot count for a proficiency label. */
export function getLevelDots(level?: string): number {
  if (!level) return DEFAULT_DOTS;
  return LEVEL_DOTS_MAP[level] ?? DEFAULT_DOTS;
}
