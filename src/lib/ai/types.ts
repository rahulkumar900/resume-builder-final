/**
 * @file types.ts
 * @description Core interfaces and data models for the AI Suggestion subsystem.
 *
 * SOLID Principles Alignment:
 * - Interface Segregation Principle (ISP): Discrete, targeted interfaces for requests, responses,
 *   and providers without unnecessary client coupling.
 * - Dependency Inversion Principle (DIP): High-level UI consumers depend upon the `IAiSuggestionProvider`
 *   abstraction rather than concrete network or heuristic implementations.
 */

export type AiSectionType =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'project'
  | 'internship'
  | 'volunteer'
  | 'leadership'
  | 'freelance'
  | 'teaching'
  | 'extracurricular'
  | 'military'
  | 'research'
  | 'publication'
  | 'award'
  | 'achievement'
  | 'certification'
  | 'course'
  | 'patent'
  | 'conference'
  | 'speaking'
  | 'openSource'
  | 'declaration'
  | 'custom';

export type AiTone = 'metrics' | 'leadership' | 'technical' | 'concise' | 'grammar';

export type AiMode = 'generate' | 'rewrite';

export type SeniorityLevel = 'entry' | 'mid' | 'senior' | 'lead';

/**
 * Section-specific request payload tailored to the unique requirements of each resume section.
 */
export interface AiSuggestionRequest {
  /** Target section receiving suggestions */
  section: AiSectionType;

  /** Generation mode: 'generate' for fresh content, 'rewrite' for improving already-written text */
  mode?: AiMode;

  /** Target job title or role being pursued (strictly required — never defaulted to a generic placeholder) */
  targetRole: string;

  /** Specific title of the active entry (job title, degree, award title, research topic, etc.) */
  entryTitle?: string;

  /** Employer, school, publisher, NGO, or issuing organization */
  organization?: string;

  /** Backwards-compatible alias for `organization` on experience items */
  company?: string;

  /** Project title or feature name (context for project/openSource entries) */
  projectName?: string;

  /** Date range string (e.g. "Jan 2022 – Present") used to select present vs past tense */
  dates?: string;

  /** List of technologies or frameworks used (for projects and tech skills) */
  technologies?: string[];

  /** Other bullets already written inside the same entry (prevents repetition) */
  siblingBullets?: string[];

  /** Candidate skills listed on the resume (keeps generated tool references grounded) */
  resumeSkills?: string[];

  /** Sub-type for custom sections (e.g. "custom_academic", "custom_statement") */
  customSectionType?: string;

  /** Target seniority level (e.g. entry-level vs senior staff) */
  seniorityLevel?: SeniorityLevel;

  /** Output tone and perspective */
  tone?: AiTone;

  /** Optional user-specified focus (e.g. "Focus on AWS cloud migration & cost savings") */
  userFocusPrompt?: string;

  /** Existing draft text when polishing or rewriting content */
  existingContent?: string;

  /** If true, bypasses the database cache and invokes fresh Gemini generation */
  forceFresh?: boolean;
}

/**
 * Structured skill category representation for 1-click addition or replacement in the resume.
 */
export interface SkillGroupSuggestion {
  category: string;
  items: string[];
}

/**
 * Result payload delivered by any suggestion provider.
 */
export interface AiSuggestionResponse {
  /** Generated bullet points or narrative summaries */
  suggestions: string[];

  /** Structured skill groups (populated when section === 'skills') */
  skillGroups?: SkillGroupSuggestion[];

  /** Source provider delivering this result */
  provider: 'gemini' | 'heuristic' | 'cache' | 'database';

  /** Processing latency in milliseconds */
  latencyMs: number;

  /** Optional database IDs for usage tracking */
  items?: Array<{ id: string; content: string; usage_count?: number }>;
}

/**
 * Contract implemented by all AI suggestion backends (Remote LLM, Offline Heuristics, Cached Decorators).
 */
export interface IAiSuggestionProvider {
  generateSuggestions(request: AiSuggestionRequest): Promise<AiSuggestionResponse>;
}
