import { ResumeData } from '@/types/resume';

const ARRAY_KEY_MAP: Record<string, keyof ResumeData> = {
  exp: 'experience',
  edu: 'education',
  proj: 'projects',
  skill: 'skills',
  cert: 'certifications',
  intern: 'internships',
  lang: 'languages',
  award: 'awards',
  ach: 'achievements',
  course: 'courses',
  pub: 'publications',
  research: 'research',
  score: 'testScores',
  ref: 'references',
  volunteer: 'volunteer',
  freelance: 'freelance',
  leadership: 'leadership',
  teaching: 'teaching',
  extracurricular: 'extracurricular',
  military: 'militaryService',
  conf: 'conferences',
  patent: 'patents',
  license: 'licenses',
  org: 'organizations',
  interest: 'interests',
  prolink: 'professionalLinks',
  sociallink: 'socialLinks',
  portfolio: 'portfolio',
  oss: 'openSource',
  speaking: 'speaking',
};

function parseTargetId(targetId: string): { prefix: string; idx: number; subKey?: string; subIdx?: number } | null {
  const parts = targetId.split('-');
  const prefix = parts[0];
  const idx = parseInt(parts[1] || '', 10);
  if (!prefix || Number.isNaN(idx)) return null;
  const subKey = parts[2];
  const subIdx = parts[3] !== undefined ? parseInt(parts[3], 10) : undefined;
  return {
    prefix,
    idx,
    subKey,
    subIdx: subIdx !== undefined && !Number.isNaN(subIdx) ? subIdx : undefined,
  };
}

/**
 * Deletes an item or nested tag/sub-item directly from ResumeData using its Canvas target ID.
 * Returns null if the target is a non-removable top-level personal field.
 */
export function deleteCanvasItemById(
  targetId: string,
  resume: ResumeData
): { label: string; apply: () => Partial<ResumeData> } | null {
  const parsed = parseTargetId(targetId);
  if (!parsed) return null;
  const { prefix, idx, subKey, subIdx } = parsed;

  if (prefix === 'skill' && subKey === 'item' && subIdx !== undefined) {
    return {
      label: 'Remove skill',
      apply: () => {
        const copy = [...(resume.skills || [])];
        if (!copy[idx]) return {};
        copy[idx] = {
          ...copy[idx],
          items: (copy[idx].items || []).filter((_, k) => k !== subIdx),
        };
        return { skills: copy };
      },
    };
  }

  if (prefix === 'custom') {
    if (subKey === 'item' && subIdx !== undefined) {
      return {
        label: 'Remove entry',
        apply: () => {
          const copy = [...(resume.customSections || [])];
          if (!copy[idx]) return {};
          copy[idx] = {
            ...copy[idx],
            items: (copy[idx].items || []).filter((_, k) => k !== subIdx),
          };
          return { customSections: copy };
        },
      };
    }
    return {
      label: 'Remove section',
      apply: () => ({
        customSections: (resume.customSections || []).filter((_, k) => k !== idx),
      }),
    };
  }

  const key = ARRAY_KEY_MAP[prefix];
  if (!key) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const existingList = resume[key] as any[] | undefined;
  if (!Array.isArray(existingList) || !existingList[idx]) return null;

  return {
    label: 'Remove item',
    apply: () => ({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      [key]: ((resume[key] as any[]) || []).filter((_, k) => k !== idx),
    }),
  };
}

/**
 * Reorders (up/down) or duplicates an entry directly from Canvas Mode using its target ID.
 */
export function moveOrDuplicateCanvasItem(
  targetId: string,
  resume: ResumeData,
  action: 'up' | 'down' | 'duplicate'
): Partial<ResumeData> | null {
  const parsed = parseTargetId(targetId);
  if (!parsed) return null;
  const { prefix, idx, subKey, subIdx } = parsed;

  if (prefix === 'custom' && subKey === 'item' && subIdx !== undefined) {
    const copy = [...(resume.customSections || [])];
    const sec = copy[idx];
    if (!sec) return null;
    const items = [...(sec.items || [])];
    if (!items[subIdx]) return null;
    if (action === 'duplicate') {
      items.splice(subIdx + 1, 0, { ...items[subIdx], id: `citem-${Date.now()}` });
    } else {
      const targetIdx = action === 'up' ? subIdx - 1 : subIdx + 1;
      if (targetIdx < 0 || targetIdx >= items.length) return null;
      [items[subIdx], items[targetIdx]] = [items[targetIdx], items[subIdx]];
    }
    copy[idx] = { ...sec, items };
    return { customSections: copy };
  }

  const key = ARRAY_KEY_MAP[prefix];
  if (!key) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const list = [...((resume[key] as any[]) || [])];
  if (!list[idx]) return null;

  if (action === 'duplicate') {
    const cloned = JSON.parse(JSON.stringify(list[idx]));
    cloned.id = `${prefix}-${Date.now()}`;
    list.splice(idx + 1, 0, cloned);
    return { [key]: list };
  }

  const targetIdx = action === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= list.length) return null;
  [list[idx], list[targetIdx]] = [list[targetIdx], list[idx]];
  return { [key]: list };
}

/**
 * Returns whether the targeted entry can move up or down within its section list.
 */
export function getCanvasItemMoveBounds(
  targetId: string,
  resume: ResumeData
): { canMoveUp: boolean; canMoveDown: boolean } {
  const parsed = parseTargetId(targetId);
  if (!parsed) return { canMoveUp: false, canMoveDown: false };
  const { prefix, idx, subKey, subIdx } = parsed;

  if (prefix === 'custom' && subKey === 'item' && subIdx !== undefined) {
    const items = resume.customSections?.[idx]?.items || [];
    return { canMoveUp: subIdx > 0, canMoveDown: subIdx < items.length - 1 };
  }

  const key = ARRAY_KEY_MAP[prefix];
  if (!key) return { canMoveUp: false, canMoveDown: false };
  const list = resume[key];
  if (!Array.isArray(list)) return { canMoveUp: false, canMoveDown: false };
  return { canMoveUp: idx > 0, canMoveDown: idx < list.length - 1 };
}

export interface CanvasItemDateTarget {
  isRange: boolean;
  startDate: string;
  endDate: string;
  current?: boolean;
  apply: (patch: { startDate?: string; endDate?: string; current?: boolean }) => Partial<ResumeData>;
}

const RANGE_DATE_PREFIXES = new Set([
  'exp', 'intern', 'volunteer', 'freelance', 'leadership', 'teaching',
  'extracurricular', 'military', 'research', 'org',
]);

const SINGLE_DATE_FIELD_MAP: Record<string, string> = {
  edu: 'graduationDate',
  cert: 'date',
  pub: 'date',
  conf: 'date',
  patent: 'date',
  award: 'date',
  ach: 'date',
  course: 'completionDate',
  license: 'date',
  speaking: 'date',
};

/**
 * Returns date-editing metadata and updater for dated canvas items (experience, education, etc.).
 */
export function getCanvasItemDateTarget(
  targetId: string,
  resume: ResumeData
): CanvasItemDateTarget | null {
  const parsed = parseTargetId(targetId);
  if (!parsed) return null;
  const { prefix, idx, subKey, subIdx } = parsed;

  if (prefix === 'custom' && subKey === 'item' && subIdx !== undefined) {
    const item = resume.customSections?.[idx]?.items?.[subIdx];
    if (!item) return null;
    const rawDate = (item.date || '').trim();
    const isRange = /[-–—]/.test(rawDate) && !/^\d{4}-\d{2}$/.test(rawDate);
    const parts = isRange ? rawDate.split(/\s*[–—-]\s*/) : [rawDate];
    const startVal = (parts[0] || '').trim();
    const endRaw = isRange ? parts.slice(1).join(' – ').trim() : '';
    const isCurr = /^present$/i.test(endRaw);
    return {
      isRange,
      startDate: startVal,
      endDate: endRaw,
      current: isCurr,
      apply: (patch) => {
        const copy = [...(resume.customSections || [])];
        const sec = copy[idx];
        if (!sec) return {};
        const items = [...(sec.items || [])];
        if (!items[subIdx]) return {};
        if (isRange) {
          const nextStart = patch.startDate ?? startVal;
          const nextEnd = patch.current ? 'Present' : patch.endDate ?? endRaw;
          const nextCombined = nextStart && nextEnd ? `${nextStart} – ${nextEnd}` : nextStart || nextEnd;
          items[subIdx] = { ...items[subIdx], date: nextCombined };
        } else {
          items[subIdx] = { ...items[subIdx], date: patch.startDate ?? items[subIdx].date };
        }
        copy[idx] = { ...sec, items };
        return { customSections: copy };
      },
    };
  }

  const key = ARRAY_KEY_MAP[prefix];
  if (!key) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const list = resume[key] as any[] | undefined;
  if (!Array.isArray(list) || !list[idx]) return null;
  const item = list[idx];

  if (RANGE_DATE_PREFIXES.has(prefix)) {
    return {
      isRange: true,
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      current: Boolean(item.current),
      apply: (patch) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const nextList = [...((resume[key] as any[]) || [])];
        if (!nextList[idx]) return {};
        nextList[idx] = {
          ...nextList[idx],
          ...(patch.startDate !== undefined ? { startDate: patch.startDate } : {}),
          ...(patch.endDate !== undefined ? { endDate: patch.endDate } : {}),
          ...(patch.current !== undefined ? { current: patch.current } : {}),
        };
        return { [key]: nextList };
      },
    };
  }

  const dateField = SINGLE_DATE_FIELD_MAP[prefix];
  if (!dateField) return null;
  return {
    isRange: false,
    startDate: item[dateField] || '',
    endDate: '',
    apply: (patch) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const nextList = [...((resume[key] as any[]) || [])];
      if (!nextList[idx]) return {};
      nextList[idx] = {
        ...nextList[idx],
        [dateField]: patch.startDate ?? nextList[idx][dateField],
      };
      return { [key]: nextList };
    },
  };
}
