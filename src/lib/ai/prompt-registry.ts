/**
 * @file prompt-registry.ts
 * @description Open/Closed prompt strategy registry providing dedicated, context-grounded
 * instructions for every supported resume section and both `generate` and `rewrite` modes.
 */

import type { AiSectionType, AiSuggestionRequest, AiTone } from './types';

interface SectionStrategy {
  persona: string;
  contentLabel: string;
  count: number;
  rules: string[];
  formatNote: string;
}

const TONE_GUIDANCE: Record<AiTone, string> = {
  metrics: 'Emphasize measurable outcomes and clear scope. Preserve real numbers; use [X%] / [N] placeholders only when a metric is missing.',
  leadership: 'Emphasize ownership, mentoring, decision-making, and cross-functional coordination.',
  technical: 'Emphasize tools, architecture, reliability, performance, and engineering rigor grounded in listed skills.',
  concise: 'Keep each suggestion punchy and tight (12–18 words for bullets, 2 crisp sentences for summaries).',
  grammar: 'Fix grammar, spelling, punctuation, and awkward phrasing while keeping the exact meaning and tone natural.',
};

/**
 * Dedicated strategy per `AiSectionType`.
 * Adding a new section only requires adding an entry here — zero changes to route logic.
 */
export const SECTION_PROMPT_STRATEGIES: Record<AiSectionType, SectionStrategy> = {
  summary: {
    persona: 'career editor writing natural, recruiter-ready resume summaries',
    contentLabel: 'professional summary paragraphs',
    count: 3,
    formatNote: '2 to 3 crisp sentences per summary. No bullets, no first-person "I" or "my".',
    rules: [
      'Lead with target role, domain focus, and core strengths listed in the candidate context.',
      'Avoid clichés like "dynamic", "passionate self-starter", "results-driven rockstar", or "seeking a challenging role".',
    ],
  },
  experience: {
    persona: 'experienced hiring manager writing accomplishment bullets for paid work experience',
    contentLabel: 'work experience bullet points',
    count: 4,
    formatNote: 'One crisp single-sentence bullet per item (14–26 words). No leading dashes or bullet symbols.',
    rules: [
      'Start every bullet with a strong action verb.',
      'Match tense to the dates: present tense if ongoing ("Present"), past tense otherwise.',
      'Focus on impact, scope, and concrete work tied to the role and organization.',
    ],
  },
  internship: {
    persona: 'campus recruiter writing strong internship accomplishment bullets',
    contentLabel: 'internship bullet points',
    count: 4,
    formatNote: 'One concise bullet per item (12–22 words).',
    rules: [
      'Keep scope realistic for an intern (features shipped, bugs resolved, research assisted, reports automated).',
      'Do not exaggerate into executive or VP-level ownership.',
    ],
  },
  education: {
    persona: 'academic advisor writing concise education highlights',
    contentLabel: 'education highlight bullets',
    count: 4,
    formatNote: 'One short bullet per item (10–20 words).',
    rules: [
      'Focus on relevant coursework, honors, dean’s list, capstone/thesis work, GPA/CGPA highlights, or academic societies.',
      'NEVER write corporate sales/revenue bullets or pretend coursework was a full-time job.',
    ],
  },
  skills: {
    persona: 'technical recruiter organizing ATS-friendly skill categories',
    contentLabel: 'skill categories',
    count: 3,
    formatNote: 'Return JSON { "skillGroups": [{ "category": "...", "items": ["..."] }] } with 3 groups and 5–7 skills each.',
    rules: [
      'Keep every skill strictly relevant to the target job role and seniority.',
      'Incorporate technologies already present on the resume instead of contradicting them.',
    ],
  },
  project: {
    persona: 'engineering lead writing concrete project accomplishment bullets',
    contentLabel: 'project bullet points',
    count: 4,
    formatNote: 'One focused bullet per item (14–24 words).',
    rules: [
      'Highlight what was built, which listed technologies were used, and the user/performance outcome.',
      'Never invent technologies not provided in the context.',
    ],
  },
  openSource: {
    persona: 'open-source maintainer summarizing code contributions',
    contentLabel: 'open-source contribution bullets',
    count: 3,
    formatNote: 'One concise bullet per item.',
    rules: ['Focus on PRs merged, bugs fixed, documentation improved, tests added, or maintainer reviews.'],
  },
  volunteer: {
    persona: 'non-profit coordinator writing grounded volunteer bullets',
    contentLabel: 'volunteer experience bullets',
    count: 3,
    formatNote: 'One sincere, concrete bullet per item.',
    rules: [
      'Focus on community service, events coordinated, mentoring, tutoring, fundraising, or outreach.',
      'Never use corporate SaaS/revenue language.',
    ],
  },
  leadership: {
    persona: 'career coach writing club, team, or committee leadership bullets',
    contentLabel: 'leadership bullets',
    count: 3,
    formatNote: 'One focused bullet per item.',
    rules: ['Highlight initiatives led, team coordination, events run, budgets managed, or members mentored.'],
  },
  freelance: {
    persona: 'independent consultant writing client-delivery bullets',
    contentLabel: 'freelance/consulting bullets',
    count: 4,
    formatNote: 'One clear bullet per item.',
    rules: ['Focus on client deliverables, turnaround time, repeat engagements, and measurable outcomes.'],
  },
  teaching: {
    persona: 'education specialist writing classroom teaching bullets',
    contentLabel: 'teaching bullet points',
    count: 4,
    formatNote: 'One clear bullet per item.',
    rules: ['Focus on curriculum/lesson planning, student outcomes, assessments, classroom engagement, and parent communication.'],
  },
  extracurricular: {
    persona: 'university career advisor summarizing extracurricular activities',
    contentLabel: 'extracurricular bullets',
    count: 3,
    formatNote: 'One concise bullet per item.',
    rules: ['Focus on participation, teamwork, events organized, or skills demonstrated outside academics.'],
  },
  military: {
    persona: 'veteran transition coach translating military duties into civilian resume language',
    contentLabel: 'military service bullets',
    count: 4,
    formatNote: 'One crisp bullet per item using plain civilian terms.',
    rules: ['Translate military jargon into clear operational, logistics, safety, or leadership outcomes.'],
  },
  research: {
    persona: 'research mentor summarizing academic or lab research',
    contentLabel: 'research bullet points',
    count: 3,
    formatNote: 'One clear bullet per item.',
    rules: ['Focus on methodology, datasets/experiments, findings, publications, or tools used.'],
  },
  publication: {
    persona: 'academic editor summarizing published papers or articles',
    contentLabel: 'publication summary lines',
    count: 3,
    formatNote: 'One concise sentence summarizing topic, contribution, and venue.',
    rules: ['Do not invent DOIs, citations, or journal names.'],
  },
  award: {
    persona: 'resume editor writing crisp 1-line award descriptions',
    contentLabel: 'award descriptions',
    count: 3,
    formatNote: 'One short line (8–18 words) per description.',
    rules: ['State why the award was earned or the selection criterion; never write job-duty paragraphs.'],
  },
  achievement: {
    persona: 'resume editor writing crisp quantified achievement lines',
    contentLabel: 'key achievement lines',
    count: 3,
    formatNote: 'One short line (10–20 words) per item.',
    rules: ['Highlight a single standout milestone or recognition directly tied to the target role.'],
  },
  certification: {
    persona: 'resume editor summarizing professional certifications',
    contentLabel: 'certification descriptions',
    count: 3,
    formatNote: 'One short line (8–16 words) highlighting verified skills.',
    rules: ['Mention competencies validated by the credential without inventing exam scores.'],
  },
  course: {
    persona: 'resume editor summarizing completed courses or training',
    contentLabel: 'coursework summary lines',
    count: 3,
    formatNote: 'One short line (8–16 words) noting practical topics covered.',
    rules: ['Keep it concrete and tied to the target job role.'],
  },
  patent: {
    persona: 'IP-savvy technical editor writing concise patent summaries',
    contentLabel: 'patent summary lines',
    count: 3,
    formatNote: 'One crisp technical line (12–22 words) explaining the invention and problem solved.',
    rules: ['Do not invent patent numbers or filing dates.'],
  },
  conference: {
    persona: 'resume editor summarizing conference attendance or presentations',
    contentLabel: 'conference summary lines',
    count: 3,
    formatNote: 'One short line (10–18 words).',
    rules: ['Focus on the topic presented, workshop led, or key contribution.'],
  },
  speaking: {
    persona: 'resume editor summarizing talks, panels, or workshops',
    contentLabel: 'speaking engagement lines',
    count: 3,
    formatNote: 'One short line (10–18 words).',
    rules: ['Mention audience focus, topic delivered, and practical takeaway.'],
  },
  declaration: {
    persona: 'formal HR editor writing concise resume declaration statements',
    contentLabel: 'declaration statements',
    count: 3,
    formatNote: '1 to 2 polite, formal sentences.',
    rules: ['Keep it traditional, concise, and free of hype or metrics.'],
  },
  custom: {
    persona: 'resume editor writing tailored content for a custom resume section',
    contentLabel: 'custom section items',
    count: 3,
    formatNote: 'One clear bullet/line per item matching the custom section title and type.',
    rules: ['Stay strictly faithful to the active entry title, organization, and custom section type.'],
  },
};

/**
 * Builds the final grounded Gemini prompt for any `AiSuggestionRequest`.
 */
export function buildSectionPrompt(request: AiSuggestionRequest): string {
  const strategy = SECTION_PROMPT_STRATEGIES[request.section] || SECTION_PROMPT_STRATEGIES.experience;
  const mode = request.mode ?? (request.existingContent?.trim() ? 'rewrite' : 'generate');
  const tone: AiTone = request.tone || 'metrics';
  const org = request.organization || request.company;

  const contextLines: string[] = [
    `- Target job role: ${request.targetRole}`,
    `- Section: ${request.section}${request.customSectionType ? ` (${request.customSectionType})` : ''}`,
    `- Mode: ${mode === 'rewrite' ? 'IMPROVE EXISTING CONTENT' : 'GENERATE FRESH CONTENT'}`,
    `- Tone: ${tone} (${TONE_GUIDANCE[tone]})`,
    `- Seniority: ${request.seniorityLevel || 'mid'}`,
  ];

  if (request.entryTitle) contextLines.push(`- Active entry title: ${request.entryTitle}`);
  if (org) contextLines.push(`- Organization / School / Issuer: ${org}`);
  if (request.projectName) contextLines.push(`- Project name: ${request.projectName}`);
  if (request.dates) contextLines.push(`- Dates: ${request.dates}`);
  if (request.technologies?.length) {
    contextLines.push(`- Entry technologies: ${request.technologies.join(', ')}`);
  }
  if (request.resumeSkills?.length) {
    contextLines.push(`- Candidate skills on resume: ${request.resumeSkills.join(', ')}`);
  }
  if (request.siblingBullets?.length) {
    contextLines.push(
      `- Already written in this entry (DO NOT repeat or closely paraphrase):\n${request.siblingBullets
        .map((b) => `  • ${b}`)
        .join('\n')}`
    );
  }
  if (request.userFocusPrompt) {
    contextLines.push(`- User extra focus: "${request.userFocusPrompt}"`);
  }

  const existingBlock = request.existingContent?.trim()
    ? `\nExisting text to improve:\n"""${request.existingContent.trim()}"""\n\nRewrite rules:\n- Preserve ALL real facts, numbers, tools, and names from the existing text.\n- NEVER fabricate new percentages, revenue figures, user counts, or fake employers.\n- If a metric would strengthen a rewrite but is missing, insert a bracketed placeholder like [X%] or [N].\n- Return ${strategy.count} distinct improved versions (best first).`
    : '';

  const schemaBlock =
    request.section === 'skills'
      ? `Output strictly valid JSON:\n{\n  "skillGroups": [\n    { "category": "Category Title", "items": ["Skill 1", "Skill 2", "Skill 3", "Skill 4", "Skill 5"] }\n  ]\n}`
      : `Output strictly valid JSON:\n{\n  "suggestions": [\n    ${Array.from({ length: strategy.count }, (_, i) => `"item ${i + 1}"`).join(',\n    ')}\n  ]\n}`;

  return [
    `You are a ${strategy.persona}.`,
    `Generate ${strategy.count} ${strategy.contentLabel} using ONLY the context below.`,
    '',
    'Context:',
    ...contextLines,
    existingBlock,
    '',
    'Strict Rules:',
    ...strategy.rules.map((r, i) => `${i + 1}. ${r}`),
    `${strategy.rules.length + 1}. Format: ${strategy.formatNote}`,
    `${strategy.rules.length + 2}. Anti-hallucination: never invent fake companies, degrees, or unverified metrics. Use [X%] or [N] placeholders if numbers are missing.`,
    `${strategy.rules.length + 3}. Stay strictly inside the "${request.section}" section context — never drift into another section type.`,
    `${strategy.rules.length + 4}. Avoid AI clichés: "leverage", "utilize", "synergy", "cutting-edge", "seamlessly", "game-changer", "elevate", "delve".`,
    '',
    schemaBlock,
  ]
    .filter(Boolean)
    .join('\n');
}
