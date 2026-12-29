import { ResumeData } from '@/types/resume';
import {
  detectEducationScoreLabel,
  EDUCATION_SCORE_PREFIX_LOOSE_RE,
  formatEducationScore,
  stripEducationScorePrefix,
} from '@/lib/educationScore';
import {
  normalize,
  normalizeBullet,
  normalizeUrl,
  matchesDateRange,
  parseDateRange,
  matchesCombinedPair,
  splitCombinedPair,
} from './canvas/textUtils';
import type { CanvasAiContext, CanvasEditTarget, SectionHeadingMatch } from './canvas/types';

export type { CanvasAiContext, CanvasEditTarget, SectionHeadingMatch };
export {
  CANVAS_PLACEHOLDER_STRINGS,
  isPlaceholderText,
  applyCanvasPlaceholders,
} from './canvas/placeholders';
export { matchSectionHeading } from './canvas/sectionHeadings';
export { deleteCanvasItemById, moveOrDuplicateCanvasItem } from './canvas/itemMutations';

/**
 * Matches a clicked text snippet from any rendered resume template back to the
 * underlying field in ResumeData so users can edit any template directly on canvas.
 */
export function matchCanvasTarget(
  clickedTextRaw: string,
  resume: ResumeData,
  hrefAttr?: string,
  preferredSection?: string,
  preferredCustomId?: string
): CanvasEditTarget | null {
  const clicked = normalize(clickedTextRaw);
  if (!clicked || clicked.length < 1) return null;
  const hrefNorm = hrefAttr ? normalizeUrl(hrefAttr) : '';

  if (preferredSection === 'customSections' || preferredSection?.startsWith('custom')) {
    const customFirst = matchCustomSectionsTarget(clicked, resume, hrefNorm, preferredCustomId);
    if (customFirst) return customFirst;
  }

  const p = resume.personalInfo;

  // 1. Personal Info fields (with URL normalization for linkedin/github/website)
  const personalFields: Array<{
    key: keyof typeof p;
    label: string;
    multiline?: boolean;
    skipSpellCheck?: boolean;
    isSummary?: boolean;
    isUrl?: boolean;
  }> = [
    { key: 'fullName', label: 'Full Name', skipSpellCheck: true },
    { key: 'jobTitle', label: 'Job Title / Headline' },
    { key: 'summary', label: 'Professional Summary', multiline: true, isSummary: true },
    { key: 'email', label: 'Email Address', skipSpellCheck: true },
    { key: 'phone', label: 'Phone Number', skipSpellCheck: true },
    { key: 'location', label: 'Location', skipSpellCheck: true },
    { key: 'website', label: 'Website / Portfolio', skipSpellCheck: true, isUrl: true },
    { key: 'linkedin', label: 'LinkedIn URL', skipSpellCheck: true, isUrl: true },
    { key: 'github', label: 'GitHub URL', skipSpellCheck: true, isUrl: true },
  ];

  for (const f of personalFields) {
    const rawVal = (p[f.key] as string) || '';
    const val = normalize(rawVal);
    if (!val) continue;

    const exactMatch =
      val === clicked ||
      (f.isUrl &&
        (normalizeUrl(val) === normalizeUrl(clicked) ||
          (hrefNorm && normalizeUrl(val) === hrefNorm))) ||
      (f.key === 'summary' && clicked.length > 24 && val.includes(clicked));

    if (exactMatch) {
      return {
        id: `personal-${String(f.key)}`,
        section: 'Personal Info',
        label: f.label,
        value: rawVal,
        multiline: Boolean(f.multiline),
        quickSectionStep: 'personal',
        isSummary: Boolean(f.isSummary),
        skipSpellCheck: Boolean(f.skipSpellCheck),
        isHrefLabel: Boolean(f.isUrl && hrefNorm && normalizeUrl(val) !== normalizeUrl(clicked)),
        aiContext: f.key === 'summary' ? { section: 'summary' } : undefined,
        applyValue: (cur, next) => ({
          personalInfo: {
            ...cur.personalInfo,
            [f.key]: next,
          },
        }),
      };
    }
  }

  // 2. Experience items, date ranges & bullets
  const expList = resume.experience || [];
  for (let i = 0; i < expList.length; i++) {
    const item = expList[i];
    const scalarFields: Array<{
      key: 'role' | 'company' | 'location' | 'startDate' | 'endDate';
      label: string;
      skipSpellCheck?: boolean;
    }> = [
      { key: 'role', label: 'Role / Title' },
      { key: 'company', label: 'Company', skipSpellCheck: true },
      { key: 'location', label: 'Location', skipSpellCheck: true },
      { key: 'startDate', label: 'Start Date', skipSpellCheck: true },
      { key: 'endDate', label: 'End Date', skipSpellCheck: true },
    ];

    for (const sf of scalarFields) {
      if (normalize(item[sf.key]) === clicked) {
        return {
          id: `exp-${i}-${sf.key}`,
          section: 'Experience',
          label: `${item.company || `Role ${i + 1}`} · ${sf.label}`,
          value: item[sf.key] || '',
          multiline: false,
          quickSectionStep: 'experience',
          skipSpellCheck: Boolean(sf.skipSpellCheck),
          applyValue: (cur, next) => {
            const copy = [...(cur.experience || [])];
            if (!copy[i]) {
              copy[i] = {
                ...item,
                id: item.id.startsWith('placeholder-') ? `exp-${Date.now()}` : item.id,
              };
            }
            copy[i] = { ...copy[i], [sf.key]: next };
            return { experience: copy };
          },
        };
      }
    }

    if (matchesCombinedPair(clicked, item.company, item.location)) {
      return {
        id: `exp-${i}-company-loc`,
        section: 'Experience',
        label: `Experience ${i + 1} · Company & Location`,
        value: `${item.company || ''}, ${item.location || ''}`,
        multiline: false,
        quickSectionStep: 'experience',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.experience || [])];
          if (!copy[i]) return {};
          const [comp, loc] = splitCombinedPair(next);
          copy[i] = {
            ...copy[i],
            company: comp,
            ...(loc !== null ? { location: loc } : {}),
          };
          return { experience: copy };
        },
      };
    }

    if (matchesCombinedPair(clicked, item.role, item.company)) {
      return {
        id: `exp-${i}-role-company`,
        section: 'Experience',
        label: `Experience ${i + 1} · Role & Company`,
        value: `${item.role || ''} at ${item.company || ''}`,
        multiline: false,
        quickSectionStep: 'experience',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.experience || [])];
          if (!copy[i]) return {};
          const [r, comp] = splitCombinedPair(next);
          copy[i] = {
            ...copy[i],
            role: r,
            ...(comp !== null ? { company: comp } : {}),
          };
          return { experience: copy };
        },
      };
    }

    if (matchesDateRange(clicked, item.startDate, item.endDate, item.current)) {
      return {
        id: `exp-${i}-daterange`,
        section: 'Experience',
        label: `${item.company || `Role ${i + 1}`} · Dates`,
        value: `${item.startDate || ''} - ${item.current ? 'Present' : item.endDate || ''}`,
        multiline: false,
        quickSectionStep: 'experience',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.experience || [])];
          if (!copy[i]) return {};
          const parsed = parseDateRange(next);
          copy[i] = {
            ...copy[i],
            startDate: parsed.startDate,
            endDate: parsed.endDate,
            current: Boolean(parsed.current),
          };
          return { experience: copy };
        },
      };
    }

    const highlights = item.highlights || [];
    const cNormAll = normalizeBullet(clicked);
    const cCompact = cNormAll.replace(/\s+/g, '');
    if (highlights.length > 1 && cCompact.length > 0) {
      const combinedCompact = highlights.map((h) => normalizeBullet(h).replace(/\s+/g, '')).join('');
      if (combinedCompact === cCompact) {
        return {
          id: `exp-${i}-hl-all`,
          section: 'Experience',
          label: `${item.role || item.company || `Role ${i + 1}`} · Description`,
          value: highlights.join('\n'),
          multiline: true,
          quickSectionStep: 'experience',
          isHighlightBullet: true,
          aiContext: {
            section: 'experience',
            entryTitle: item.role,
            company: item.company,
            organization: item.company,
            dates: [item.startDate, item.current ? 'Present' : item.endDate].filter(Boolean).join(' – '),
            siblingBullets: highlights,
          },
          applyValue: (cur, next) => {
            const copy = [...(cur.experience || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], highlights: [next] };
            return { experience: copy };
          },
        };
      }
    }
    for (let j = 0; j < highlights.length; j++) {
      const hNorm = normalizeBullet(highlights[j]);
      const hCompact = hNorm.replace(/\s+/g, '');
      if (
        hNorm &&
        (hNorm === cNormAll ||
          (cCompact.length > 0 && hCompact === cCompact) ||
          (cNormAll.length > 14 && hNorm.includes(cNormAll)))
      ) {
        return {
          id: `exp-${i}-hl-${j}`,
          section: 'Experience',
          label: `${item.role || item.company || `Role ${i + 1}`} · Bullet ${j + 1}`,
          value: highlights[j] || '',
          multiline: true,
          quickSectionStep: 'experience',
          isHighlightBullet: true,
          aiContext: {
            section: 'experience',
            entryTitle: item.role,
            company: item.company,
            organization: item.company,
            dates: [item.startDate, item.current ? 'Present' : item.endDate].filter(Boolean).join(' – '),
            siblingBullets: highlights,
          },
          applyValue: (cur, next) => {
            const copy = [...(cur.experience || [])];
            if (!copy[i]) {
              copy[i] = {
                ...item,
                id: item.id.startsWith('placeholder-') ? `exp-${Date.now()}` : item.id,
              };
            }
            const hCopy = [...(copy[i].highlights || [])];
            hCopy[j] = next;
            copy[i] = { ...copy[i], highlights: hCopy };
            return { experience: copy };
          },
          onAddBullet: (cur) => {
            const copy = [...(cur.experience || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy.splice(j + 1, 0, 'Delivered measurable impact by...');
            copy[i] = { ...copy[i], highlights: hCopy };
            return { experience: copy };
          },
          onDeleteBullet: (cur) => {
            const copy = [...(cur.experience || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy.splice(j, 1);
            copy[i] = { ...copy[i], highlights: hCopy };
            return { experience: copy };
          },
        };
      }
    }
  }

  // 3. Education items & bullets
  const eduList = resume.education || [];
  for (let i = 0; i < eduList.length; i++) {
    const item = eduList[i];
    const scalarFields: Array<{
      key: 'degree' | 'school' | 'location' | 'graduationDate' | 'gpa';
      label: string;
      skipSpellCheck?: boolean;
    }> = [
      { key: 'degree', label: 'Degree' },
      { key: 'school', label: 'School / University', skipSpellCheck: true },
      { key: 'location', label: 'Location', skipSpellCheck: true },
      { key: 'graduationDate', label: 'Graduation Date', skipSpellCheck: true },
      { key: 'gpa', label: 'GPA / Score', skipSpellCheck: true },
    ];
    for (const sf of scalarFields) {
      const val = normalize(item[sf.key]);
      const formattedGpa =
        sf.key === 'gpa' ? normalize(formatEducationScore(item.gpa, item.gpaLabel).full) : '';
      const isGpaMatch =
        sf.key === 'gpa' &&
        Boolean(val) &&
        (val === clicked ||
          formattedGpa === clicked ||
          stripEducationScorePrefix(clicked) === stripEducationScorePrefix(val) ||
          (EDUCATION_SCORE_PREFIX_LOOSE_RE.test(clicked) &&
            clicked.replace(EDUCATION_SCORE_PREFIX_LOOSE_RE, '') === stripEducationScorePrefix(val)));
      if (val && (val === clicked || isGpaMatch)) {
        return {
          id: `edu-${i}-${sf.key}`,
          section: 'Education',
          label: `${item.school || `Education ${i + 1}`} · ${sf.label}`,
          value: item[sf.key] || '',
          multiline: false,
          quickSectionStep: 'education',
          skipSpellCheck: Boolean(sf.skipSpellCheck),
          applyValue: (cur, next) => {
            const copy = [...(cur.education || [])];
            if (!copy[i]) {
              copy[i] = {
                ...item,
                id: item.id.startsWith('placeholder-') ? `edu-${Date.now()}` : item.id,
              };
            }
            if (sf.key === 'gpa') {
              const cleaned = stripEducationScorePrefix(next);
              const detected = detectEducationScoreLabel(next);
              copy[i] = {
                ...copy[i],
                gpa: cleaned,
                ...(detected ? { gpaLabel: detected } : {}),
              };
            } else {
              copy[i] = { ...copy[i], [sf.key]: next };
            }
            return { education: copy };
          },
        };
      }
    }

    if (matchesCombinedPair(clicked, item.school, item.location)) {
      return {
        id: `edu-${i}-school-loc`,
        section: 'Education',
        label: `Education ${i + 1} · School & Location`,
        value: `${item.school || ''}, ${item.location || ''}`,
        multiline: false,
        quickSectionStep: 'education',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.education || [])];
          if (!copy[i]) return {};
          const [sch, loc] = splitCombinedPair(next);
          copy[i] = {
            ...copy[i],
            school: sch,
            ...(loc !== null ? { location: loc } : {}),
          };
          return { education: copy };
        },
      };
    }

    if (matchesCombinedPair(clicked, item.degree, item.school)) {
      return {
        id: `edu-${i}-degree-school`,
        section: 'Education',
        label: `Education ${i + 1} · Degree & School`,
        value: `${item.degree || ''}, ${item.school || ''}`,
        multiline: false,
        quickSectionStep: 'education',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.education || [])];
          if (!copy[i]) return {};
          const [deg, sch] = splitCombinedPair(next);
          copy[i] = {
            ...copy[i],
            degree: deg,
            ...(sch !== null ? { school: sch } : {}),
          };
          return { education: copy };
        },
      };
    }

    const highlights = item.highlights || [];
    for (let j = 0; j < highlights.length; j++) {
      if (normalize(highlights[j]) === clicked) {
        return {
          id: `edu-${i}-hl-${j}`,
          section: 'Education',
          label: `${item.school || `Education ${i + 1}`} · Detail ${j + 1}`,
          value: highlights[j] || '',
          multiline: true,
          quickSectionStep: 'education',
          applyValue: (cur, next) => {
            const copy = [...(cur.education || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy[j] = next;
            copy[i] = { ...copy[i], highlights: hCopy };
            return { education: copy };
          },
        };
      }
    }
  }

  // 4. Projects items, links, technologies & bullets
  const projList = resume.projects || [];
  for (let i = 0; i < projList.length; i++) {
    const item = projList[i];
    if (normalize(item.title) === clicked) {
      return {
        id: `proj-${i}-title`,
        section: 'Projects',
        label: `Project ${i + 1} · Title`,
        value: item.title || '',
        multiline: false,
        quickSectionStep: 'projects',
        applyValue: (cur, next) => {
          const copy = [...(cur.projects || [])];
          if (!copy[i]) {
            copy[i] = {
              ...item,
              id: item.id.startsWith('placeholder-') ? `proj-${Date.now()}` : item.id,
            };
          }
          copy[i] = { ...copy[i], title: next };
          return { projects: copy };
        },
      };
    }

    if (
      item.link &&
      (normalize(item.link) === clicked ||
        normalizeUrl(item.link) === normalizeUrl(clicked) ||
        (hrefNorm && normalizeUrl(item.link) === hrefNorm))
    ) {
      return {
        id: `proj-${i}-link`,
        section: 'Projects',
        label: `${item.title || `Project ${i + 1}`} · Live URL`,
        value: item.link,
        multiline: false,
        quickSectionStep: 'projects',
        skipSpellCheck: true,
        isHrefLabel: Boolean(hrefNorm && normalizeUrl(item.link) !== normalizeUrl(clicked)),
        applyValue: (cur, next) => {
          const copy = [...(cur.projects || [])];
          if (!copy[i]) return {};
          copy[i] = { ...copy[i], link: next };
          return { projects: copy };
        },
      };
    }

    const cleanTechClicked = clicked
      .replace(/^(technologies|tech\s*stack|stack|tools|built\s*with)\s*:\s*/i, '')
      .replace(/^[–—\-•|·]\s*/, '')
      .replace(/^[\(\[\{]\s*|\s*[\)\]\}]$/g, '')
      .trim();
    const techJoinedComma = normalize((item.technologies || []).join(', '));
    const techJoinedDot = normalize((item.technologies || []).join(' • '));
    const techJoinedPipe = normalize((item.technologies || []).join(' | '));
    const techJoinedSlash = normalize((item.technologies || []).join(' / '));
    if (
      techJoinedComma &&
      (cleanTechClicked === techJoinedComma ||
        cleanTechClicked === techJoinedDot ||
        cleanTechClicked === techJoinedPipe ||
        cleanTechClicked === techJoinedSlash)
    ) {
      return {
        id: `proj-${i}-tech-all`,
        section: 'Projects',
        label: `${item.title || 'Project'} · Tech Stack`,
        value: (item.technologies || []).join(', '),
        multiline: false,
        quickSectionStep: 'projects',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.projects || [])];
          if (!copy[i]) return {};
          const cleanedNext = next
            .replace(/^(technologies|tech\s*stack|stack|tools|built\s*with)\s*:\s*/i, '')
            .replace(/^[–—\-•|·]\s*/, '')
            .replace(/^[\(\[\{]\s*|\s*[\)\]\}]$/g, '');
          copy[i] = {
            ...copy[i],
            technologies: cleanedNext.split(/[,•|/]/).map((t) => t.trim()).filter(Boolean),
          };
          return { projects: copy };
        },
      };
    }

    for (let tIdx = 0; tIdx < (item.technologies || []).length; tIdx++) {
      if (normalize(item.technologies[tIdx]) === clicked) {
        return {
          id: `proj-${i}-tech-${tIdx}`,
          section: 'Projects',
          label: `${item.title || 'Project'} · Technology`,
          value: item.technologies[tIdx],
          multiline: false,
          quickSectionStep: 'projects',
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.projects || [])];
            if (!copy[i]) return {};
            const techs = [...(copy[i].technologies || [])];
            techs[tIdx] = next;
            copy[i] = { ...copy[i], technologies: techs };
            return { projects: copy };
          },
        };
      }
    }

    const highlights = item.highlights || [];
    const cNormAll = normalizeBullet(clicked);
    const cCompact = cNormAll.replace(/\s+/g, '');
    if (highlights.length > 1 && cCompact.length > 0) {
      const combinedCompact = highlights.map((h) => normalizeBullet(h).replace(/\s+/g, '')).join('');
      if (combinedCompact === cCompact) {
        return {
          id: `proj-${i}-hl-all`,
          section: 'Projects',
          label: `${item.title || `Project ${i + 1}`} · Description`,
          value: highlights.join('\n'),
          multiline: true,
          quickSectionStep: 'projects',
          isHighlightBullet: true,
          aiContext: {
            section: 'project',
            entryTitle: item.title,
            projectName: item.title,
            technologies: item.technologies,
            siblingBullets: highlights,
          },
          applyValue: (cur, next) => {
            const copy = [...(cur.projects || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], highlights: [next] };
            return { projects: copy };
          },
        };
      }
    }
    for (let j = 0; j < highlights.length; j++) {
      const hNorm = normalizeBullet(highlights[j]);
      const hCompact = hNorm.replace(/\s+/g, '');
      if (
        hNorm &&
        (hNorm === cNormAll ||
          (cCompact.length > 0 && hCompact === cCompact) ||
          (cNormAll.length > 14 && hNorm.includes(cNormAll)))
      ) {
        return {
          id: `proj-${i}-hl-${j}`,
          section: 'Projects',
          label: `${item.title || `Project ${i + 1}`} · Bullet ${j + 1}`,
          value: highlights[j] || '',
          multiline: true,
          quickSectionStep: 'projects',
          isHighlightBullet: true,
          aiContext: {
            section: 'project',
            entryTitle: item.title,
            projectName: item.title,
            technologies: item.technologies,
            siblingBullets: highlights,
          },
          applyValue: (cur, next) => {
            const copy = [...(cur.projects || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy[j] = next;
            copy[i] = { ...copy[i], highlights: hCopy };
            return { projects: copy };
          },
          onAddBullet: (cur) => {
            const copy = [...(cur.projects || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy.splice(j + 1, 0, 'Built feature using...');
            copy[i] = { ...copy[i], highlights: hCopy };
            return { projects: copy };
          },
          onDeleteBullet: (cur) => {
            const copy = [...(cur.projects || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy.splice(j, 1);
            copy[i] = { ...copy[i], highlights: hCopy };
            return { projects: copy };
          },
        };
      }
    }
  }

  // 5. Skills categories & individual skills
  const ensureSkillCat = (cur: ResumeData, idx: number, templateCat: (typeof skillList)[number]) => {
    const copy = [...(cur.skills || [])];
    if (!copy[idx]) {
      copy[idx] = {
        ...templateCat,
        id: templateCat.id.startsWith('placeholder-') ? `skill-${Date.now()}` : templateCat.id,
        items: [...(templateCat.items || [])],
      };
    } else {
      copy[idx] = { ...copy[idx], items: [...(copy[idx].items || [])] };
    }
    return copy;
  };

  const skillList = resume.skills || [];
  for (let i = 0; i < skillList.length; i++) {
    const cat = skillList[i];
    const catNorm = normalize(cat.category);
    if (catNorm && (catNorm === clicked || `${catNorm}:` === clicked)) {
      return {
        id: `skill-${i}-cat`,
        section: 'Skills',
        label: `Skill Group ${i + 1} · Category`,
        value: cat.category || '',
        multiline: false,
        quickSectionStep: 'skills',
        aiContext: { section: 'skills' },
        applyValue: (cur, next) => {
          const copy = ensureSkillCat(cur, i, cat);
          copy[i] = { ...copy[i], category: next.replace(/:$/, '').trim() };
          return { skills: copy };
        },
      };
    }

    const joinedComma = normalize((cat.items || []).join(', '));
    const joinedDot = normalize((cat.items || []).join(' • '));
    const joinedPipe = normalize((cat.items || []).join(' | '));
    const groupedLine = catNorm && joinedComma ? `${catNorm}: ${joinedComma}` : '';

    if (groupedLine && clicked === groupedLine) {
      return {
        id: `skill-${i}-grouped`,
        section: 'Skills',
        label: `${cat.category || 'Skills'} (Group: Items)`,
        value: `${cat.category}: ${(cat.items || []).join(', ')}`,
        multiline: false,
        quickSectionStep: 'skills',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = ensureSkillCat(cur, i, cat);
          const colonIdx = next.indexOf(':');
          if (colonIdx !== -1) {
            const nextCat = next.slice(0, colonIdx).trim();
            const nextItems = next
              .slice(colonIdx + 1)
              .split(/[,•|]/)
              .map((s) => s.trim())
              .filter(Boolean);
            copy[i] = { ...copy[i], category: nextCat || copy[i].category, items: nextItems };
          } else {
            const nextItems = next
              .split(/[,•|]/)
              .map((s) => s.trim())
              .filter(Boolean);
            copy[i] = { ...copy[i], items: nextItems };
          }
          return { skills: copy };
        },
      };
    }

    if (joinedComma && (clicked === joinedComma || clicked === joinedDot || clicked === joinedPipe)) {
      return {
        id: `skill-${i}-all`,
        section: 'Skills',
        label: `${cat.category || 'Skills'} (comma-separated)`,
        value: (cat.items || []).join(', '),
        multiline: false,
        quickSectionStep: 'skills',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = ensureSkillCat(cur, i, cat);
          copy[i] = {
            ...copy[i],
            items: next.split(/[,•|]/).map((s) => s.trim()).filter(Boolean),
          };
          return { skills: copy };
        },
        onAddBullet: (cur) => {
          const copy = ensureSkillCat(cur, i, cat);
          const items = [...(copy[i].items || [])];
          items.push(`Skill ${items.length + 1}`);
          copy[i] = { ...copy[i], items };
          return { skills: copy };
        },
      };
    }

    for (let j = 0; j < (cat.items || []).length; j++) {
      const skillName = cat.items[j];
      const level = cat.levels?.[skillName];
      const clickedNoLevel = clicked.replace(/\s*\([^)]+\)\s*$/, '').trim();
      const matchesSkillWithLevel =
        level &&
        (clicked === `${normalize(skillName)} (${normalize(level)})` ||
          matchesCombinedPair(clicked, skillName, level));

      if (
        normalize(skillName) === clicked ||
        normalize(skillName) === clickedNoLevel ||
        matchesSkillWithLevel
      ) {
        return {
          id: `skill-${i}-item-${j}`,
          section: 'Skills',
          label: `${cat.category || 'Skill'} · Item ${j + 1}`,
          value: skillName || '',
          multiline: false,
          quickSectionStep: 'skills',
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = ensureSkillCat(cur, i, cat);
            const items = [...(copy[i].items || [])];
            const lvlMatch = next.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
            const cleanedSkill = (lvlMatch ? lvlMatch[1] : next).trim();
            if (!cleanedSkill) {
              items.splice(j, 1);
            } else if (cleanedSkill.includes(',')) {
              const splitItems = cleanedSkill.split(',').map((s) => s.trim()).filter(Boolean);
              items.splice(j, 1, ...splitItems);
            } else {
              items[j] = cleanedSkill;
            }
            const nextLevels = { ...(copy[i].levels || {}) };
            if (lvlMatch && cleanedSkill) {
              nextLevels[cleanedSkill] = lvlMatch[2].trim();
            }
            copy[i] = { ...copy[i], items, levels: nextLevels };
            return { skills: copy };
          },
          onAddBullet: (cur) => {
            const copy = ensureSkillCat(cur, i, cat);
            const items = [...(copy[i].items || [])];
            items.splice(j + 1, 0, 'New Skill');
            copy[i] = { ...copy[i], items };
            return { skills: copy };
          },
          onDeleteBullet: (cur) => {
            const copy = ensureSkillCat(cur, i, cat);
            const items = (copy[i].items || []).filter((_, k) => k !== j);
            copy[i] = { ...copy[i], items };
            return { skills: copy };
          },
        };
      }
    }
  }

  // Fallback for flattened ungrouped skills list across all active categories (skills-flat)
  const activeSkillCats = skillList.filter((c) => c.enabled !== false);
  if (activeSkillCats.length > 0) {
    const flatRaw = activeSkillCats.flatMap((c) => c.items || []);
    const flatWithLevels = activeSkillCats.flatMap((c) =>
      (c.items || []).map((it) => (c.levels?.[it] ? `${it} (${c.levels[it]})` : it))
    );
    const flatComma = normalize(flatRaw.join(', '));
    const flatLevelComma = normalize(flatWithLevels.join(', '));
    const flatDot = normalize(flatRaw.join(' • '));
    const flatPipe = normalize(flatRaw.join(' | '));
    if (
      flatComma &&
      (clicked === flatComma ||
        clicked === flatLevelComma ||
        clicked === flatDot ||
        clicked === flatPipe)
    ) {
      return {
        id: 'skill-0-all',
        section: 'Skills',
        label: 'Skills (comma-separated)',
        value: flatRaw.join(', '),
        multiline: false,
        quickSectionStep: 'skills',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const nextItems = next
            .split(/[,•|]/)
            .map((s) => s.replace(/\s*\([^)]+\)\s*$/, '').trim())
            .filter(Boolean);
          const copy = ensureSkillCat(cur, 0, activeSkillCats[0]);
          copy[0] = { ...copy[0], items: nextItems };
          return { skills: copy.slice(0, 1).concat(copy.slice(1).map((c) => ({ ...c, items: [] }))) };
        },
        onAddBullet: (cur) => {
          const copy = ensureSkillCat(cur, 0, activeSkillCats[0]);
          const items = [...(copy[0].items || [])];
          items.push(`Skill ${flatRaw.length + 1}`);
          copy[0] = { ...copy[0], items };
          return { skills: copy };
        },
      };
    }
  }

  // 6. Certifications
  const certList = resume.certifications || [];
  for (let i = 0; i < certList.length; i++) {
    const cert = certList[i];
    const certFields: Array<{ key: 'name' | 'issuer' | 'date'; label: string; skipSpellCheck?: boolean }> = [
      { key: 'name', label: 'Name' },
      { key: 'issuer', label: 'Issuer', skipSpellCheck: true },
      { key: 'date', label: 'Date', skipSpellCheck: true },
    ];
    for (const cf of certFields) {
      if (normalize(cert[cf.key]) === clicked) {
        return {
          id: `cert-${i}-${cf.key}`,
          section: 'Certifications',
          label: `Certification ${i + 1} · ${cf.label}`,
          value: cert[cf.key] || '',
          multiline: false,
          quickSectionStep: 'certifications',
          skipSpellCheck: Boolean(cf.skipSpellCheck),
          applyValue: (cur, next) => {
            const copy = [...(cur.certifications || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [cf.key]: next };
            return { certifications: copy };
          },
        };
      }
    }
    if (matchesCombinedPair(clicked, cert.name, cert.issuer)) {
      return {
        id: `cert-${i}-name-issuer`,
        section: 'Certifications',
        label: `Certification ${i + 1} · Name & Issuer`,
        value: `${cert.name || ''} • ${cert.issuer || ''}`,
        multiline: false,
        quickSectionStep: 'certifications',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.certifications || [])];
          if (!copy[i]) return {};
          const [n, iss] = splitCombinedPair(next);
          copy[i] = { ...copy[i], name: n, ...(iss !== null ? { issuer: iss } : {}) };
          return { certifications: copy };
        },
      };
    }
    if (matchesCombinedPair(clicked, cert.issuer, cert.date)) {
      return {
        id: `cert-${i}-issuer-date`,
        section: 'Certifications',
        label: `Certification ${i + 1} · Issuer & Date`,
        value: `${cert.issuer || ''} • ${cert.date || ''}`,
        multiline: false,
        quickSectionStep: 'certifications',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.certifications || [])];
          if (!copy[i]) return {};
          const [iss, d] = splitCombinedPair(next);
          copy[i] = { ...copy[i], issuer: iss, ...(d !== null ? { date: d } : {}) };
          return { certifications: copy };
        },
      };
    }
  }

  // 7. Internships
  const internList = resume.internships || [];
  for (let i = 0; i < internList.length; i++) {
    const item = internList[i];
    const internFields: Array<{
      key: 'role' | 'company' | 'location' | 'startDate' | 'endDate';
      label: string;
      skipSpellCheck?: boolean;
    }> = [
      { key: 'role', label: 'Role' },
      { key: 'company', label: 'Company', skipSpellCheck: true },
      { key: 'location', label: 'Location', skipSpellCheck: true },
      { key: 'startDate', label: 'Start Date', skipSpellCheck: true },
      { key: 'endDate', label: 'End Date', skipSpellCheck: true },
    ];
    for (const inf of internFields) {
      if (normalize(item[inf.key]) === clicked) {
        return {
          id: `intern-${i}-${inf.key}`,
          section: 'Internships',
          label: `Internship ${i + 1} · ${inf.label}`,
          value: item[inf.key] || '',
          multiline: false,
          quickSectionStep: 'internships',
          skipSpellCheck: Boolean(inf.skipSpellCheck),
          applyValue: (cur, next) => {
            const copy = [...(cur.internships || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [inf.key]: next };
            return { internships: copy };
          },
        };
      }
    }
    if (matchesCombinedPair(clicked, item.company, item.location)) {
      return {
        id: `intern-${i}-company-loc`,
        section: 'Internships',
        label: `Internship ${i + 1} · Company & Location`,
        value: `${item.company || ''}, ${item.location || ''}`,
        multiline: false,
        quickSectionStep: 'internships',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.internships || [])];
          if (!copy[i]) return {};
          const [comp, loc] = splitCombinedPair(next);
          copy[i] = { ...copy[i], company: comp, ...(loc !== null ? { location: loc } : {}) };
          return { internships: copy };
        },
      };
    }
    if (matchesDateRange(clicked, item.startDate, item.endDate)) {
      return {
        id: `intern-${i}-daterange`,
        section: 'Internships',
        label: `Internship ${i + 1} · Dates`,
        value: `${item.startDate || ''} - ${item.endDate || ''}`,
        multiline: false,
        quickSectionStep: 'internships',
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.internships || [])];
          if (!copy[i]) return {};
          const parsed = parseDateRange(next);
          copy[i] = { ...copy[i], startDate: parsed.startDate, endDate: parsed.endDate };
          return { internships: copy };
        },
      };
    }
    for (let j = 0; j < (item.highlights || []).length; j++) {
      if (normalize(item.highlights[j]) === clicked) {
        return {
          id: `intern-${i}-hl-${j}`,
          section: 'Internships',
          label: `${item.company || 'Internship'} · Bullet ${j + 1}`,
          value: item.highlights[j] || '',
          multiline: true,
          quickSectionStep: 'internships',
          isHighlightBullet: true,
          aiContext: {
            section: 'internship',
            entryTitle: item.role,
            company: item.company,
            organization: item.company,
            dates: [item.startDate, item.current ? 'Present' : item.endDate].filter(Boolean).join(' – '),
            siblingBullets: item.highlights || [],
          },
          applyValue: (cur, next) => {
            const copy = [...(cur.internships || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy[j] = next;
            copy[i] = { ...copy[i], highlights: hCopy };
            return { internships: copy };
          },
        };
      }
    }
  }

  // 8. Languages
  const langList = resume.languages || [];
  const ensureLang = (cur: ResumeData, idx: number, templateLang: (typeof langList)[number]) => {
    const copy = [...(cur.languages || [])];
    if (!copy[idx]) {
      copy[idx] = {
        ...templateLang,
        id: templateLang.id.startsWith('placeholder-') ? `lang-${Date.now()}` : templateLang.id,
      };
    }
    return copy;
  };

  for (let i = 0; i < langList.length; i++) {
    const lang = langList[i];
    if (normalize(lang.language) === clicked) {
      return {
        id: `lang-${i}-name`,
        section: 'Languages',
        label: `Language ${i + 1}`,
        value: lang.language || '',
        multiline: false,
        quickSectionStep: 'languages',
        applyValue: (cur, next) => {
          const copy = ensureLang(cur, i, lang);
          copy[i] = { ...copy[i], language: next };
          return { languages: copy };
        },
      };
    }
    if (normalize(lang.proficiency) === clicked) {
      return {
        id: `lang-${i}-prof`,
        section: 'Languages',
        label: `${lang.language || `Language ${i + 1}`} · Proficiency`,
        value: lang.proficiency || '',
        multiline: false,
        quickSectionStep: 'languages',
        applyValue: (cur, next) => {
          const copy = ensureLang(cur, i, lang);
          copy[i] = { ...copy[i], proficiency: next };
          return { languages: copy };
        },
      };
    }
  }

  // 9. Role-based sections (volunteer, freelance, leadership, teaching, extracurricular)
  const roleSections: Array<{
    key: 'volunteer' | 'freelance' | 'leadership' | 'teaching' | 'extracurricular';
    label: string;
    orgField: 'organization' | 'client' | 'institution';
  }> = [
    { key: 'volunteer', label: 'Volunteer', orgField: 'organization' },
    { key: 'freelance', label: 'Freelance', orgField: 'client' },
    { key: 'leadership', label: 'Leadership', orgField: 'organization' },
    { key: 'teaching', label: 'Teaching', orgField: 'institution' },
    { key: 'extracurricular', label: 'Extracurricular', orgField: 'organization' },
  ];

  for (const sec of roleSections) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const list = (resume[sec.key] as any[]) || [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (normalize(item.role) === clicked) {
        return {
          id: `${sec.key}-${i}-role`,
          section: sec.label,
          label: `${sec.label} ${i + 1} · Role`,
          value: item.role || '',
          multiline: false,
          quickSectionStep: sec.key,
          applyValue: (cur, next) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const copy = [...((cur[sec.key] as any[]) || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], role: next };
            return { [sec.key]: copy };
          },
        };
      }
      if (normalize(item[sec.orgField]) === clicked) {
        return {
          id: `${sec.key}-${i}-org`,
          section: sec.label,
          label: `${sec.label} ${i + 1} · Organization`,
          value: item[sec.orgField] || '',
          multiline: false,
          quickSectionStep: sec.key,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const copy = [...((cur[sec.key] as any[]) || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [sec.orgField]: next };
            return { [sec.key]: copy };
          },
        };
      }
      if (normalize(item.location) === clicked) {
        return {
          id: `${sec.key}-${i}-loc`,
          section: sec.label,
          label: `${sec.label} ${i + 1} · Location`,
          value: item.location || '',
          multiline: false,
          quickSectionStep: sec.key,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const copy = [...((cur[sec.key] as any[]) || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], location: next };
            return { [sec.key]: copy };
          },
        };
      }
      if (matchesDateRange(clicked, item.startDate, item.endDate, item.current)) {
        const display = `${item.startDate || ''} – ${item.current ? 'Present' : item.endDate || ''}`.trim();
        return {
          id: `${sec.key}-${i}-daterange`,
          section: sec.label,
          label: `${item.role || sec.label} · Dates`,
          value: display,
          multiline: false,
          quickSectionStep: sec.key,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const copy = [...((cur[sec.key] as any[]) || [])];
            if (!copy[i]) return {};
            const parsed = parseDateRange(next);
            copy[i] = {
              ...copy[i],
              startDate: parsed.startDate,
              endDate: parsed.endDate,
              current: Boolean(parsed.current),
            };
            return { [sec.key]: copy };
          },
        };
      }
      for (let j = 0; j < (item.highlights || []).length; j++) {
        if (normalize(item.highlights[j]) === clicked) {
          return {
            id: `${sec.key}-${i}-hl-${j}`,
            section: sec.label,
            label: `${item.role || sec.label} · Bullet ${j + 1}`,
            value: item.highlights[j] || '',
            multiline: true,
            quickSectionStep: sec.key,
            isHighlightBullet: true,
            aiContext: {
              section: sec.key as import('@/lib/ai/types').AiSectionType,
              entryTitle: item.role,
              company: item[sec.orgField],
              organization: item[sec.orgField],
              dates: [item.startDate, item.current ? 'Present' : item.endDate].filter(Boolean).join(' – '),
              siblingBullets: item.highlights || [],
            },
            applyValue: (cur, next) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const copy = [...((cur[sec.key] as any[]) || [])];
              if (!copy[i]) return {};
              const hCopy = [...(copy[i].highlights || [])];
              hCopy[j] = next;
              copy[i] = { ...copy[i], highlights: hCopy };
              return { [sec.key]: copy };
            },
          };
        }
      }
    }
  }

  // 10. Awards, Achievements, Courses, Publications, Custom Sections, Declaration
  for (let i = 0; i < (resume.awards || []).length; i++) {
    const item = resume.awards![i];
    for (const k of ['title', 'issuer', 'date', 'summary'] as const) {
      if (normalize(item[k]) === clicked) {
        return {
          id: `award-${i}-${k}`,
          section: 'Awards',
          label: `Award ${i + 1} · ${k}`,
          value: item[k] || '',
          multiline: k === 'summary',
          skipSpellCheck: k === 'issuer' || k === 'date',
          applyValue: (cur, next) => {
            const copy = [...(cur.awards || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { awards: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.achievements || []).length; i++) {
    const item = resume.achievements![i];
    for (const k of ['title', 'description', 'date'] as const) {
      if (normalize(item[k]) === clicked) {
        return {
          id: `ach-${i}-${k}`,
          section: 'Achievements',
          label: `Achievement ${i + 1} · ${k}`,
          value: item[k] || '',
          multiline: k === 'description',
          skipSpellCheck: k === 'date',
          applyValue: (cur, next) => {
            const copy = [...(cur.achievements || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { achievements: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.courses || []).length; i++) {
    const item = resume.courses![i];
    for (const k of ['name', 'institution', 'completionDate'] as const) {
      if (normalize(item[k]) === clicked) {
        return {
          id: `course-${i}-${k}`,
          section: 'Courses',
          label: `Course ${i + 1} · ${k}`,
          value: item[k] || '',
          multiline: false,
          skipSpellCheck: k !== 'name',
          applyValue: (cur, next) => {
            const copy = [...(cur.courses || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { courses: copy };
          },
        };
      }
    }
  }

  // Extended sections: publications, research, testScores, licenses, patents, openSource, portfolio, speaking, references
  for (let i = 0; i < (resume.publications || []).length; i++) {
    const item = resume.publications![i];
    for (const k of ['title', 'publisher', 'date', 'authors', 'summary', 'url'] as const) {
      const val = item[k];
      if (val && (normalize(val) === clicked || (k === 'url' && hrefNorm && normalizeUrl(val) === hrefNorm))) {
        return {
          id: `pub-${i}-${k}`,
          section: 'Publications',
          label: `Publication ${i + 1} · ${k}`,
          value: val,
          multiline: k === 'summary',
          skipSpellCheck: k === 'date' || k === 'url' || k === 'authors' || k === 'publisher',
          isHrefLabel: Boolean(k === 'url' && hrefNorm && normalizeUrl(val) !== normalizeUrl(clicked)),
          applyValue: (cur, next) => {
            const copy = [...(cur.publications || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { publications: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.research || []).length; i++) {
    const item = resume.research![i];
    for (const k of ['title', 'institution', 'location', 'startDate', 'endDate'] as const) {
      const val = item[k];
      if (val && normalize(val) === clicked) {
        return {
          id: `research-${i}-${k}`,
          section: 'Research',
          label: `Research ${i + 1} · ${k}`,
          value: val,
          multiline: false,
          skipSpellCheck: k !== 'title',
          applyValue: (cur, next) => {
            const copy = [...(cur.research || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { research: copy };
          },
        };
      }
    }
    if (matchesDateRange(clicked, item.startDate, item.endDate, item.current)) {
      return {
        id: `research-${i}-daterange`,
        section: 'Research',
        label: `Research ${i + 1} · Dates`,
        value: `${item.startDate || ''} - ${item.current ? 'Present' : item.endDate || ''}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.research || [])];
          if (!copy[i]) return {};
          const parsed = parseDateRange(next);
          copy[i] = { ...copy[i], startDate: parsed.startDate, endDate: parsed.endDate, current: Boolean(parsed.current) };
          return { research: copy };
        },
      };
    }
    for (let h = 0; h < (item.highlights || []).length; h++) {
      if (normalize(item.highlights[h]) === clicked) {
        return {
          id: `research-${i}-hl-${h}`,
          section: 'Research',
          label: `Research ${i + 1} · Bullet ${h + 1}`,
          value: item.highlights[h],
          multiline: true,
          isHighlightBullet: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.research || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy[h] = next;
            copy[i] = { ...copy[i], highlights: hCopy };
            return { research: copy };
          },
        };
      }
    }
  }

    for (let i = 0; i < (resume.testScores || []).length; i++) {
    const item = resume.testScores![i];
    const combinedScore = item.maxScore ? `${normalize(item.score)} / ${normalize(item.maxScore)}` : '';
    if (combinedScore && clicked === combinedScore) {
      return {
        id: `score-${i}-combined`,
        section: 'Test Scores',
        label: `${item.testName || `Score ${i + 1}`} · Score`,
        value: `${item.score || ''} / ${item.maxScore || ''}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.testScores || [])];
          if (!copy[i]) return {};
          const parts = next.split('/').map((p) => p.trim());
          copy[i] = {
            ...copy[i],
            score: parts[0] || next,
            ...(parts[1] !== undefined ? { maxScore: parts[1] } : {}),
          };
          return { testScores: copy };
        },
      };
    }
    for (const k of ['testName', 'score', 'date', 'maxScore'] as const) {
      const val = item[k];
      if (val && normalize(val) === clicked) {
        return {
          id: `score-${i}-${k}`,
          section: 'Test Scores',
          label: `Test Score ${i + 1} · ${k}`,
          value: val,
          multiline: false,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.testScores || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { testScores: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.references || []).length; i++) {
    const item = resume.references![i];
    if (matchesCombinedPair(clicked, item.position, item.company)) {
      return {
        id: `ref-${i}-pos-comp`,
        section: 'References',
        label: `${item.name || `Reference ${i + 1}`} · Role & Company`,
        value: `${item.position || ''}, ${item.company || ''}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.references || [])];
          if (!copy[i]) return {};
          const [pos, comp] = splitCombinedPair(next);
          copy[i] = { ...copy[i], position: pos, ...(comp !== null ? { company: comp } : {}) };
          return { references: copy };
        },
      };
    }
    if (matchesCombinedPair(clicked, item.email, item.phone)) {
      return {
        id: `ref-${i}-email-phone`,
        section: 'References',
        label: `${item.name || `Reference ${i + 1}`} · Contact`,
        value: `${item.email || ''} • ${item.phone || ''}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.references || [])];
          if (!copy[i]) return {};
          const [em, ph] = splitCombinedPair(next);
          copy[i] = { ...copy[i], email: em, ...(ph !== null ? { phone: ph } : {}) };
          return { references: copy };
        },
      };
    }
    for (const k of ['name', 'position', 'company', 'email', 'phone', 'relation'] as const) {
      const val = item[k];
      if (val && normalize(val) === clicked) {
        return {
          id: `ref-${i}-${k}`,
          section: 'References',
          label: `Reference ${i + 1} · ${k}`,
          value: val,
          multiline: false,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.references || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { references: copy };
          },
        };
      }
    }
  }

  // Remaining 11 sections: militaryService, conferences, patents, licenses, organizations,
  // interests, professionalLinks, socialLinks, portfolio, openSource, speaking
  for (let i = 0; i < (resume.militaryService || []).length; i++) {
    const item = resume.militaryService![i];
    for (const k of ['role', 'branch', 'rank', 'location', 'startDate', 'endDate'] as const) {
      const val = item[k];
      if (val && normalize(val) === clicked) {
        return {
          id: `military-${i}-${k}`,
          section: 'Military Service',
          label: `Military ${i + 1} · ${k}`,
          value: val,
          multiline: false,
          skipSpellCheck: k !== 'role',
          applyValue: (cur, next) => {
            const copy = [...(cur.militaryService || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { militaryService: copy };
          },
        };
      }
    }
    if (matchesDateRange(clicked, item.startDate, item.endDate, item.current)) {
      return {
        id: `military-${i}-daterange`,
        section: 'Military Service',
        label: `Military ${i + 1} · Dates`,
        value: `${item.startDate || ''} - ${item.current ? 'Present' : item.endDate || ''}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.militaryService || [])];
          if (!copy[i]) return {};
          const parsed = parseDateRange(next);
          copy[i] = { ...copy[i], startDate: parsed.startDate, endDate: parsed.endDate, current: Boolean(parsed.current) };
          return { militaryService: copy };
        },
      };
    }
    for (let h = 0; h < (item.highlights || []).length; h++) {
      if (normalizeBullet(item.highlights[h]) === normalizeBullet(clicked)) {
        return {
          id: `military-${i}-hl-${h}`,
          section: 'Military Service',
          label: `Military ${i + 1} · Bullet ${h + 1}`,
          value: item.highlights[h],
          multiline: true,
          isHighlightBullet: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.militaryService || [])];
            if (!copy[i]) return {};
            const hCopy = [...(copy[i].highlights || [])];
            hCopy[h] = next;
            copy[i] = { ...copy[i], highlights: hCopy };
            return { militaryService: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.conferences || []).length; i++) {
    const item = resume.conferences![i];
    if (matchesCombinedPair(clicked, item.location, item.date)) {
      return {
        id: `conf-${i}-loc-date`,
        section: 'Conferences',
        label: `Conference ${i + 1} · Location & Date`,
        value: `${item.location || ''} • ${item.date || ''}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.conferences || [])];
          if (!copy[i]) return {};
          const [loc, d] = splitCombinedPair(next);
          copy[i] = { ...copy[i], location: loc, ...(d !== null ? { date: d } : {}) };
          return { conferences: copy };
        },
      };
    }
    for (const k of ['name', 'topic', 'location', 'date', 'url'] as const) {
      const val = item[k];
      if (val && (normalize(val) === clicked || (k === 'url' && hrefNorm && normalizeUrl(val) === hrefNorm))) {
        return {
          id: `conf-${i}-${k}`,
          section: 'Conferences',
          label: `Conference ${i + 1} · ${k}`,
          value: val,
          multiline: false,
          skipSpellCheck: k !== 'name' && k !== 'topic',
          isHrefLabel: Boolean(k === 'url' && hrefNorm && normalizeUrl(val) !== normalizeUrl(clicked)),
          applyValue: (cur, next) => {
            const copy = [...(cur.conferences || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { conferences: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.patents || []).length; i++) {
    const item = resume.patents![i];
    if (item.patentNumber && clicked === `patent #${normalize(item.patentNumber).toLowerCase()}`) {
      return {
        id: `patent-${i}-patentNumber`,
        section: 'Patents',
        label: `Patent ${i + 1} · Number`,
        value: item.patentNumber,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.patents || [])];
          if (!copy[i]) return {};
          copy[i] = { ...copy[i], patentNumber: next.replace(/^patent\s*#?/i, '').trim() };
          return { patents: copy };
        },
      };
    }
    for (const k of ['title', 'patentNumber', 'issuer', 'date', 'url', 'summary'] as const) {
      const val = item[k];
      if (val && (normalize(val) === clicked || (k === 'url' && hrefNorm && normalizeUrl(val) === hrefNorm))) {
        return {
          id: `patent-${i}-${k}`,
          section: 'Patents',
          label: `Patent ${i + 1} · ${k}`,
          value: val,
          multiline: k === 'summary',
          skipSpellCheck: k !== 'title' && k !== 'summary',
          isHrefLabel: Boolean(k === 'url' && hrefNorm && normalizeUrl(val) !== normalizeUrl(clicked)),
          applyValue: (cur, next) => {
            const copy = [...(cur.patents || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { patents: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.licenses || []).length; i++) {
    const item = resume.licenses![i];
    if (item.issuingAuthority && item.licenseNumber && clicked === `${normalize(item.issuingAuthority)} • License #${normalize(item.licenseNumber)}`) {
      return {
        id: `license-${i}-auth-num`,
        section: 'Licenses',
        label: `License ${i + 1} · Authority & #`,
        value: `${item.issuingAuthority} • ${item.licenseNumber}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.licenses || [])];
          if (!copy[i]) return {};
          const [auth, num] = splitCombinedPair(next.replace(/license\s*#?/i, ''));
          copy[i] = { ...copy[i], issuingAuthority: auth, ...(num !== null ? { licenseNumber: num } : {}) };
          return { licenses: copy };
        },
      };
    }
    for (const k of ['name', 'issuingAuthority', 'licenseNumber', 'date'] as const) {
      const val = item[k];
      if (val && normalize(val) === clicked) {
        return {
          id: `license-${i}-${k}`,
          section: 'Licenses',
          label: `License ${i + 1} · ${k}`,
          value: val,
          multiline: false,
          skipSpellCheck: k !== 'name',
          applyValue: (cur, next) => {
            const copy = [...(cur.licenses || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { licenses: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.organizations || []).length; i++) {
    const item = resume.organizations![i];
    if (matchesDateRange(clicked, item.startDate, item.endDate, item.current)) {
      return {
        id: `org-${i}-daterange`,
        section: 'Organizations',
        label: `Organization ${i + 1} · Dates`,
        value: `${item.startDate || ''} - ${item.current ? 'Present' : item.endDate || ''}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.organizations || [])];
          if (!copy[i]) return {};
          const parsed = parseDateRange(next);
          copy[i] = { ...copy[i], startDate: parsed.startDate, endDate: parsed.endDate, current: Boolean(parsed.current) };
          return { organizations: copy };
        },
      };
    }
    for (const k of ['name', 'role', 'startDate', 'endDate'] as const) {
      const val = item[k];
      if (val && normalize(val) === clicked) {
        return {
          id: `org-${i}-${k}`,
          section: 'Organizations',
          label: `Organization ${i + 1} · ${k}`,
          value: val,
          multiline: false,
          skipSpellCheck: k !== 'role',
          applyValue: (cur, next) => {
            const copy = [...(cur.organizations || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { organizations: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.interests || []).length; i++) {
    const item = resume.interests![i];
    if (normalize(item.name) === clicked) {
      return {
        id: `interest-${i}-name`,
        section: 'Interests',
        label: `Interest ${i + 1}`,
        value: item.name,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.interests || [])];
          if (!copy[i]) return {};
          copy[i] = { ...copy[i], name: next };
          return { interests: copy };
        },
      };
    }
  }

  for (const linkSec of [
    { key: 'professionalLinks' as const, prefix: 'prolink', title: 'Professional Links' },
    { key: 'socialLinks' as const, prefix: 'sociallink', title: 'Social Profiles' },
  ]) {
    const list = resume[linkSec.key] || [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (normalize(item.label) === clicked || `${normalize(item.label)}:` === clicked) {
        return {
          id: `${linkSec.prefix}-${i}-label`,
          section: linkSec.title,
          label: `${linkSec.title} · Label`,
          value: item.label,
          multiline: false,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur[linkSec.key] || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], label: next.replace(/:$/, '') };
            return { [linkSec.key]: copy };
          },
        };
      }
      if (normalize(item.url) === clicked || normalizeUrl(item.url) === normalizeUrl(clicked) || (hrefNorm && normalizeUrl(item.url) === hrefNorm)) {
        return {
          id: `${linkSec.prefix}-${i}-url`,
          section: linkSec.title,
          label: `${item.label || 'Link'} · URL`,
          value: item.url,
          multiline: false,
          skipSpellCheck: true,
          isHrefLabel: Boolean(hrefNorm && normalizeUrl(item.url) !== normalizeUrl(clicked)),
          applyValue: (cur, next) => {
            const copy = [...(cur[linkSec.key] || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], url: next };
            return { [linkSec.key]: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.portfolio || []).length; i++) {
    const item = resume.portfolio![i];
    for (const k of ['title', 'url', 'description'] as const) {
      const val = item[k];
      if (val && (normalize(val) === clicked || (k === 'url' && (normalizeUrl(val) === normalizeUrl(clicked) || (hrefNorm && normalizeUrl(val) === hrefNorm))))) {
        return {
          id: `portfolio-${i}-${k}`,
          section: 'Portfolio',
          label: `Portfolio ${i + 1} · ${k}`,
          value: val,
          multiline: k === 'description',
          skipSpellCheck: k === 'url',
          isHrefLabel: Boolean(k === 'url' && hrefNorm && normalizeUrl(val) !== normalizeUrl(clicked)),
          applyValue: (cur, next) => {
            const copy = [...(cur.portfolio || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { portfolio: copy };
          },
        };
      }
    }
    const techJoined = normalize((item.technologies || []).join(', '));
    if (techJoined && clicked === techJoined) {
      return {
        id: `portfolio-${i}-tech`,
        section: 'Portfolio',
        label: `${item.title || 'Portfolio'} · Tech Stack`,
        value: techJoined,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.portfolio || [])];
          if (!copy[i]) return {};
          copy[i] = { ...copy[i], technologies: next.split(/[,•|/]/).map((t) => t.trim()).filter(Boolean) };
          return { portfolio: copy };
        },
      };
    }
  }

  for (let i = 0; i < (resume.openSource || []).length; i++) {
    const item = resume.openSource![i];
    for (const k of ['projectName', 'repoUrl', 'role', 'description', 'stars'] as const) {
      const val = item[k];
      if (val && (normalize(val) === clicked || (k === 'repoUrl' && (normalizeUrl(val) === normalizeUrl(clicked) || (hrefNorm && normalizeUrl(val) === hrefNorm))))) {
        return {
          id: `oss-${i}-${k}`,
          section: 'Open Source',
          label: `Open Source ${i + 1} · ${k}`,
          value: val,
          multiline: k === 'description',
          skipSpellCheck: k !== 'description' && k !== 'role',
          isHrefLabel: Boolean(k === 'repoUrl' && hrefNorm && normalizeUrl(val) !== normalizeUrl(clicked)),
          applyValue: (cur, next) => {
            const copy = [...(cur.openSource || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { openSource: copy };
          },
        };
      }
    }
  }

  for (let i = 0; i < (resume.speaking || []).length; i++) {
    const item = resume.speaking![i];
    if (matchesCombinedPair(clicked, item.eventName, item.date)) {
      return {
        id: `speaking-${i}-event-date`,
        section: 'Speaking',
        label: `Talk ${i + 1} · Event & Date`,
        value: `${item.eventName || ''} • ${item.date || ''}`,
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.speaking || [])];
          if (!copy[i]) return {};
          const [ev, d] = splitCombinedPair(next);
          copy[i] = { ...copy[i], eventName: ev, ...(d !== null ? { date: d } : {}) };
          return { speaking: copy };
        },
      };
    }
    for (const k of ['topic', 'eventName', 'date', 'location', 'url'] as const) {
      const val = item[k];
      if (val && (normalize(val) === clicked || (k === 'url' && hrefNorm && normalizeUrl(val) === hrefNorm))) {
        return {
          id: `speaking-${i}-${k}`,
          section: 'Speaking',
          label: `Talk ${i + 1} · ${k}`,
          value: val,
          multiline: false,
          skipSpellCheck: k !== 'topic',
          isHrefLabel: Boolean(k === 'url' && hrefNorm && normalizeUrl(val) !== normalizeUrl(clicked)),
          applyValue: (cur, next) => {
            const copy = [...(cur.speaking || [])];
            if (!copy[i]) return {};
            copy[i] = { ...copy[i], [k]: next };
            return { speaking: copy };
          },
        };
      }
    }
  }

  const customMatched = matchCustomSectionsTarget(clicked, resume, hrefNorm, preferredCustomId);
  if (customMatched) return customMatched;

  if (resume.declaration) {
    for (const k of ['text', 'place', 'date', 'signatureName'] as const) {
      if (normalize(resume.declaration[k]) === clicked) {
        return {
          id: `decl-${k}`,
          section: 'Declaration',
          label: `Declaration · ${k}`,
          value: resume.declaration[k] || '',
          multiline: k === 'text',
          skipSpellCheck: k !== 'text',
          applyValue: (cur, next) => ({
            declaration: {
              text: cur.declaration?.text || '',
              place: cur.declaration?.place,
              date: cur.declaration?.date,
              signatureName: cur.declaration?.signatureName,
              [k]: next,
            },
          }),
        };
      }
    }
  }

  return null;
}

function matchCustomSectionsTarget(
  clicked: string,
  resume: ResumeData,
  hrefNorm: string,
  preferredCustomId?: string
): CanvasEditTarget | null {
  const all = resume.customSections || [];
  const indices: number[] = [];
  if (preferredCustomId) {
    const preferredIdx = all.findIndex((cs) => cs.id === preferredCustomId);
    if (preferredIdx >= 0) {
      indices.push(preferredIdx);
    }
  }
  for (let i = 0; i < all.length; i++) {
    if (!indices.includes(i)) indices.push(i);
  }
  for (const i of indices) {
    const cs = all[i];
    if (normalize(cs.title) === clicked) {
      return {
        id: `custom-${i}-title`,
        section: cs.title || 'Custom Section',
        label: `Section Title`,
        value: cs.title || '',
        multiline: false,
        skipSpellCheck: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.customSections || [])];
          if (!copy[i]) return {};
          copy[i] = { ...copy[i], title: next };
          return { customSections: copy };
        },
      };
    }
    if (cs.content && normalize(cs.content) === clicked) {
      return {
        id: `custom-${i}-content`,
        section: cs.title || 'Custom Section',
        label: `${cs.title || 'Statement'} · Content`,
        value: cs.content,
        multiline: true,
        isSummary: true,
        applyValue: (cur, next) => {
          const copy = [...(cur.customSections || [])];
          if (!copy[i]) return {};
          copy[i] = { ...copy[i], content: next };
          return { customSections: copy };
        },
      };
    }
    for (let j = 0; j < (cs.items || []).length; j++) {
      const item = cs.items[j];
      for (const k of [
        'title',
        'subtitle',
        'date',
        'location',
        'description',
        'issuer',
        'score',
        'level',
        'link',
        'email',
        'phone',
      ] as const) {
        const val = item[k];
        if (!val) continue;
        const cleanClicked = clicked
          .replace(/^[✉️📞🔗•\-]\s*/u, '')
          .replace(/^(?:(?:GPA(?:\s*\/\s*Honors)?|CGPA|SGPA|CPI|Percentage|Percent|Grade|Score|Marks|Honors):\s*|Patent\s*#|License\s*#)/i, '')
          .trim();
        const matched =
          normalize(val) === clicked ||
          normalize(val) === cleanClicked ||
          (k === 'link' && (normalizeUrl(val) === normalizeUrl(clicked) || (hrefNorm && normalizeUrl(val) === hrefNorm)));
        if (matched) {
          return {
            id: `custom-${i}-item-${j}-${k}`,
            section: cs.title || 'Custom Section',
            label: `${cs.title || 'Custom'} · ${k}`,
            value: val,
            multiline: k === 'description',
            skipSpellCheck: k === 'date' || k === 'location' || k === 'link' || k === 'email' || k === 'phone' || k === 'score' || k === 'issuer',
            isHrefLabel: Boolean(k === 'link' && hrefNorm && normalizeUrl(val) !== normalizeUrl(clicked)),
            applyValue: (cur, next) => {
              const copy = [...(cur.customSections || [])];
              if (!copy[i]) return {};
              const items = [...(copy[i].items || [])];
              if (!items[j]) return {};
              items[j] = { ...items[j], [k]: next };
              copy[i] = { ...copy[i], items };
              return { customSections: copy };
            },
          };
        }
      }

      if (matchesCombinedPair(clicked, item.subtitle, item.location)) {
        return {
          id: `custom-${i}-item-${j}-sub-loc`,
          section: cs.title || 'Custom Section',
          label: `${cs.title || 'Custom'} · Org & Location`,
          value: `${item.subtitle || ''}, ${item.location || ''}`,
          multiline: false,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.customSections || [])];
            if (!copy[i]) return {};
            const items = [...(copy[i].items || [])];
            if (!items[j]) return {};
            const [sub, loc] = splitCombinedPair(next);
            items[j] = { ...items[j], subtitle: sub, ...(loc !== null ? { location: loc } : {}) };
            copy[i] = { ...copy[i], items };
            return { customSections: copy };
          },
        };
      }
      if (matchesCombinedPair(clicked, item.title, item.level) || clicked === `${normalize(item.title)} (${normalize(item.level)})`) {
        return {
          id: `custom-${i}-item-${j}-title-level`,
          section: cs.title || 'Custom Section',
          label: `${cs.title || 'Levels'} · Item & Level`,
          value: `${item.title || ''} (${item.level || ''})`,
          multiline: false,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.customSections || [])];
            if (!copy[i]) return {};
            const items = [...(copy[i].items || [])];
            if (!items[j]) return {};
            const parenMatch = next.match(/^(.+?)\s*\((.+?)\)\s*$/);
            if (parenMatch) {
              items[j] = { ...items[j], title: parenMatch[1].trim(), level: parenMatch[2].trim() };
            } else {
              const [t, lvl] = splitCombinedPair(next);
              items[j] = { ...items[j], title: t, ...(lvl !== null ? { level: lvl } : {}) };
            }
            copy[i] = { ...copy[i], items };
            return { customSections: copy };
          },
        };
      }
      if (matchesCombinedPair(clicked, item.title, item.score) || clicked === `${normalize(item.title)}: ${normalize(item.score)}`) {
        return {
          id: `custom-${i}-item-${j}-title-score`,
          section: cs.title || 'Custom Section',
          label: `${cs.title || 'Key Metrics'} · Metric & Value`,
          value: `${item.title || ''}: ${item.score || ''}`,
          multiline: false,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.customSections || [])];
            if (!copy[i]) return {};
            const items = [...(copy[i].items || [])];
            if (!items[j]) return {};
            const colonIdx = next.indexOf(':');
            if (colonIdx !== -1) {
              items[j] = {
                ...items[j],
                title: next.slice(0, colonIdx).trim(),
                score: next.slice(colonIdx + 1).trim(),
              };
            } else {
              const [t, sc] = splitCombinedPair(next);
              items[j] = { ...items[j], title: t, ...(sc !== null ? { score: sc } : {}) };
            }
            copy[i] = { ...copy[i], items };
            return { customSections: copy };
          },
        };
      }
      if (matchesCombinedPair(clicked, item.issuer, item.date)) {
        return {
          id: `custom-${i}-item-${j}-issuer-date`,
          section: cs.title || 'Custom Section',
          label: `${cs.title || 'Accreditations'} · Issuer & Date`,
          value: `${item.issuer || ''} • ${item.date || ''}`,
          multiline: false,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.customSections || [])];
            if (!copy[i]) return {};
            const items = [...(copy[i].items || [])];
            if (!items[j]) return {};
            const [iss, d] = splitCombinedPair(next);
            items[j] = { ...items[j], issuer: iss, ...(d !== null ? { date: d } : {}) };
            copy[i] = { ...copy[i], items };
            return { customSections: copy };
          },
        };
      }
      if (matchesCombinedPair(clicked, item.email, item.phone)) {
        return {
          id: `custom-${i}-item-${j}-email-phone`,
          section: cs.title || 'Custom Section',
          label: `${cs.title || 'Contacts'} · Email & Phone`,
          value: `${item.email || ''} • ${item.phone || ''}`,
          multiline: false,
          skipSpellCheck: true,
          applyValue: (cur, next) => {
            const copy = [...(cur.customSections || [])];
            if (!copy[i]) return {};
            const items = [...(copy[i].items || [])];
            if (!items[j]) return {};
            const [em, ph] = splitCombinedPair(next);
            items[j] = { ...items[j], email: em, ...(ph !== null ? { phone: ph } : {}) };
            copy[i] = { ...copy[i], items };
            return { customSections: copy };
          },
        };
      }

      // Tag List / Showcase items[] (or comma-separated description fallback)
      const resolvedTags =
        item.items && item.items.length > 0
          ? item.items
          : item.description
          ? item.description.split(',').map((s) => s.trim()).filter(Boolean)
          : [];
      if (resolvedTags.length > 0) {
        const cleanTagsClicked = clicked
          .replace(/^(technologies|tech\s*stack|stack|tags|skills)\s*:\s*/i, '')
          .replace(/^[\(\[\{]\s*|\s*[\)\]\}]$/g, '')
          .trim();
        const joinedComma = normalize(resolvedTags.join(', '));
        const joinedDot = normalize(resolvedTags.join(' • '));
        if (cleanTagsClicked === joinedComma || cleanTagsClicked === joinedDot) {
          return {
            id: `custom-${i}-item-${j}-tags-all`,
            section: cs.title || 'Custom Section',
            label: `${cs.title || 'Tags'} (comma-separated)`,
            value: resolvedTags.join(', '),
            multiline: false,
            skipSpellCheck: true,
            applyValue: (cur, next) => {
              const copy = [...(cur.customSections || [])];
              if (!copy[i]) return {};
              const items = [...(copy[i].items || [])];
              if (!items[j]) return {};
              const cleaned = next.replace(/^[\(\[\{]\s*|\s*[\)\]\}]$/g, '');
              items[j] = {
                ...items[j],
                items: cleaned.split(/[,•|/]/).map((t) => t.trim()).filter(Boolean),
              };
              copy[i] = { ...copy[i], items };
              return { customSections: copy };
            },
            onAddBullet: (cur) => {
              const copy = [...(cur.customSections || [])];
              if (!copy[i]) return {};
              const items = [...(copy[i].items || [])];
              if (!items[j]) return {};
              items[j] = { ...items[j], items: [...resolvedTags, `Tag ${resolvedTags.length + 1}`] };
              copy[i] = { ...copy[i], items };
              return { customSections: copy };
            },
          };
        }
        for (let tIdx = 0; tIdx < resolvedTags.length; tIdx++) {
          if (normalize(resolvedTags[tIdx]) === clicked) {
            return {
              id: `custom-${i}-item-${j}-tag-${tIdx}`,
              section: cs.title || 'Custom Section',
              label: `${cs.title || 'Tag List'} · Tag ${tIdx + 1}`,
              value: resolvedTags[tIdx],
              multiline: false,
              skipSpellCheck: true,
              applyValue: (cur, next) => {
                const copy = [...(cur.customSections || [])];
                if (!copy[i]) return {};
                const items = [...(copy[i].items || [])];
                if (!items[j]) return {};
                const tags = [...resolvedTags];
                const trimmed = next.trim();
                if (!trimmed) {
                  tags.splice(tIdx, 1);
                } else if (trimmed.includes(',')) {
                  const splitTags = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
                  tags.splice(tIdx, 1, ...splitTags);
                } else {
                  tags[tIdx] = trimmed;
                }
                items[j] = { ...items[j], items: tags };
                copy[i] = { ...copy[i], items };
                return { customSections: copy };
              },
              onAddBullet: (cur) => {
                const copy = [...(cur.customSections || [])];
                if (!copy[i]) return {};
                const items = [...(copy[i].items || [])];
                if (!items[j]) return {};
                const tags = [...resolvedTags];
                tags.splice(tIdx + 1, 0, 'New Tag');
                items[j] = { ...items[j], items: tags };
                copy[i] = { ...copy[i], items };
                return { customSections: copy };
              },
              onDeleteBullet: (cur) => {
                const copy = [...(cur.customSections || [])];
                if (!copy[i]) return {};
                const items = [...(copy[i].items || [])];
                if (!items[j]) return {};
                const tags = resolvedTags.filter((_, k) => k !== tIdx);
                items[j] = { ...items[j], items: tags };
                copy[i] = { ...copy[i], items };
                return { customSections: copy };
              },
            };
          }
        }
      }

      for (let h = 0; h < (item.highlights || []).length; h++) {
        if (normalize(item.highlights![h]) === clicked) {
          return {
            id: `custom-${i}-item-${j}-hl-${h}`,
            section: cs.title || 'Custom Section',
            label: `${cs.title || 'Custom'} · Bullet ${h + 1}`,
            value: item.highlights![h],
            multiline: true,
            isHighlightBullet: true,
            aiContext: {
              section: 'custom',
              entryTitle: item.title,
              organization: item.subtitle,
              dates: item.date,
              siblingBullets: item.highlights || [],
              customSectionType: cs.type,
            },
            applyValue: (cur, next) => {
              const copy = [...(cur.customSections || [])];
              if (!copy[i]) return {};
              const items = [...(copy[i].items || [])];
              if (!items[j]) return {};
              const hCopy = [...(items[j].highlights || [])];
              hCopy[h] = next;
              items[j] = { ...items[j], highlights: hCopy };
              copy[i] = { ...copy[i], items };
              return { customSections: copy };
            },
            onAddBullet: (cur) => {
              const copy = [...(cur.customSections || [])];
              if (!copy[i]) return {};
              const items = [...(copy[i].items || [])];
              if (!items[j]) return {};
              const hCopy = [...(items[j].highlights || [])];
              hCopy.splice(h + 1, 0, 'Delivered measurable impact by...');
              items[j] = { ...items[j], highlights: hCopy };
              copy[i] = { ...copy[i], items };
              return { customSections: copy };
            },
            onDeleteBullet: (cur) => {
              const copy = [...(cur.customSections || [])];
              if (!copy[i]) return {};
              const items = [...(copy[i].items || [])];
              if (!items[j]) return {};
              const hCopy = [...(items[j].highlights || [])];
              hCopy.splice(h, 1);
              items[j] = { ...items[j], highlights: hCopy };
              copy[i] = { ...copy[i], items };
              return { customSections: copy };
            },
          };
        }
      }
    }
  }

  return null;
}
