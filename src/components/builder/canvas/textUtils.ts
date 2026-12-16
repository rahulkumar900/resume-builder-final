export const normalize = (str: string | undefined | null): string =>
  (str || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();

export const normalizeBullet = (str: string | undefined | null): string =>
  normalize(str).replace(/^[•\-*▪▸◦]\s+/, '').trim();

export const normalizeUrl = (str: string | undefined | null): string =>
  normalize(str)
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/\/+$/, '')
    .toLowerCase();

export function matchesDateRange(
  clicked: string,
  startDate?: string,
  endDate?: string,
  current?: boolean
): boolean {
  const s = normalize(startDate);
  const e = current ? 'Present' : normalize(endDate);
  if (!s && !e) return false;
  const cNorm = clicked.replace(/\s*[–—-]\s*/g, ' - ').trim();
  const expected = `${s} - ${e}`.trim();
  if (cNorm === expected) return true;
  if (endDate && cNorm === `${s} - ${normalize(endDate)}`) return true;
  return false;
}

export function parseDateRange(nextValue: string): {
  startDate: string;
  endDate: string;
  current?: boolean;
} {
  const parts = nextValue.split(/\s*[–—-]\s*/);
  const startDate = normalize(parts[0] || '');
  const endRaw = normalize(parts.slice(1).join(' - ') || '');
  const isPresent = /^present$/i.test(endRaw);
  return {
    startDate,
    endDate: isPresent ? 'Present' : endRaw,
    ...(isPresent ? { current: true } : {}),
  };
}

export function matchesCombinedPair(clicked: string, a?: string, b?: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return false;
  const seps = [', ', ' • ', ' | ', ' - ', ' – ', ' — ', ' · ', ' at ', ' @ '];
  return seps.some((sep) => clicked === `${na}${sep}${nb}`);
}

export function splitCombinedPair(nextValue: string): [string, string | null] {
  const clean = normalize(nextValue);
  // Prefer explicit non-comma separators first (so "City, Country" keeps its comma intact)
  const strongSeps = [' • ', ' | ', ' – ', ' — ', ' · ', ' at ', ' @ ', ' - '];
  for (const sep of strongSeps) {
    const idx = clean.indexOf(sep);
    if (idx !== -1) {
      return [clean.slice(0, idx).trim(), clean.slice(idx + sep.length).trim()];
    }
  }
  const firstComma = clean.indexOf(', ');
  if (firstComma !== -1) {
    return [clean.slice(0, firstComma).trim(), clean.slice(firstComma + 2).trim()];
  }
  return [clean, null];
}
