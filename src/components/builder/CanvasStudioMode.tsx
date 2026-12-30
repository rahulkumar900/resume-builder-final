'use client';

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Plus,
  RefreshCw,
  X,
  PanelLeft,
  MousePointerClick,
  Highlighter,
} from 'lucide-react';
import { ResumeData, ResumeSectionId, CustomSectionType, CustomSectionItem } from '@/types/resume';
import { AiTone } from '@/lib/ai/types';
import {
  CanvasEditTarget,
  SectionHeadingMatch,
  applyCanvasPlaceholders,
  isPlaceholderText,
  matchCanvasTarget,
  matchSectionHeading,
  moveOrDuplicateCanvasItem,
} from '@/components/builder/CanvasFieldMatcher';
import { analyzeResumeAts } from '@/lib/ats/ats-analyzer';
import { checkGrammar } from '@/lib/grammar/grammarEngine';
import { aiSuggestionService } from '@/lib/ai/suggestion-service';
import { buildAiRequestFromContext, isValidJobRole } from '@/lib/ai/context-builder';
import { getSectionFallbackSuggestions } from '@/lib/ai/output-validator';
import { getTemplateLayout, getDefaultSectionOrder } from '@/lib/templates/ordering';
import { getTemplateDefaultSkillsGrouping } from '@/lib/templates/skills-sanitizer';
import { CanvasHoverIssueCard } from '@/components/builder/canvas/CanvasHoverIssueCard';
import { CanvasSectionToolbar } from '@/components/builder/canvas/CanvasSectionToolbar';
import { CanvasInlineToolbar } from '@/components/builder/canvas/CanvasInlineToolbar';
import { CanvasAddSectionModal, QuickSectionKind } from '@/components/builder/canvas/CanvasAddSectionModal';
import { buildDefaultSectionItemPatch } from '@/components/builder/canvas/sectionDefaults';

interface CanvasStudioModeProps {
  enabled: boolean;
  resume: ResumeData;
  onChange: (updated: Partial<ResumeData>) => void;
  onSwitchToSplit: (sectionStep?: string) => void;
  onOpenCheck: () => void;
  children: React.ReactNode;
}

interface HoverIssueState {
  kind: 'weak' | 'metric' | 'empty';
  title: string;
  reason: string;
  quickFix?: string;
  element: HTMLElement;
  pos: { top: number; left: number };
}

const WEAK_PHRASE_REGEX =
  /\b(responsible for|helped with|worked on|assisted with|duties included|tasked with|participated in)\b/i;
const METRIC_REGEX =
  /(\d+%|\$\d+|₹\d+|\b\d+\s?(users|customers|clients|team|engineers|ms|sec|x|k|m|hrs|hours|days)\b|\b\d{2,}\b)/i;

const ALLOWED_RICH_TAGS = new Set(['b', 'strong', 'i', 'em', 'u', 'br', 'p', 'ul', 'ol', 'li', 'a']);

/**
 * Sanitizes contentEditable innerHTML while preserving semantic inline formatting tags
 * (<strong>, <em>, <u>, <p>, <a>, <br>) and unwrapping browser-injected <span>/<font>.
 */
function sanitizeRichHtml(rawHtml: string, fallbackPlainText: string): string {
  if (typeof document === 'undefined') return fallbackPlainText;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = rawHtml;

  const cleanNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = Array.from(el.childNodes).map(cleanNode).join('');

    if (tag === 'br') return '<br />';
    if (tag === 'div') {
      return inner ? `<p>${inner}</p>` : '';
    }
    if (!ALLOWED_RICH_TAGS.has(tag)) {
      // Unwrap <span>, <font>, etc. while keeping their children/formatting
      return inner;
    }
    if (tag === 'a') {
      const href = el.getAttribute('href');
      if (href && /^(https?:|mailto:|tel:)/i.test(href)) {
        return `<a href="${href.replace(/"/g, '&quot;')}">${inner}</a>`;
      }
      return inner;
    }
    return `<${tag}>${inner}</${tag}>`;
  };

  const cleaned = Array.from(wrapper.childNodes).map(cleanNode).join('').trim();
  const hasRichTags = /<(b|strong|i|em|u|br|p|ul|ol|li|a)\b/i.test(cleaned);
  return hasRichTags ? cleaned : fallbackPlainText;
}

export const CanvasStudioMode: React.FC<CanvasStudioModeProps> = ({
  enabled,
  resume,
  onChange,
  onSwitchToSplit,
  onOpenCheck,
  children,
}) => {
  const [activeTarget, setActiveTarget] = useState<CanvasEditTarget | null>(null);
  const [toolbarPos, setToolbarPos] = useState<{
    top: number;
    left: number;
    maxWidth?: number;
    placement?: 'above' | 'below';
  }>({
    top: 140,
    left: 200,
    placement: 'above',
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 1600);
  }, []);
  const [highlightsOn, setHighlightsOn] = useState<boolean>(true);
  const [tipIndex, setTipIndex] = useState(0);

  // Minimal hover popup state
  const [hoverIssue, setHoverIssue] = useState<HoverIssueState | null>(null);

  // Active section block controls state
  const [activeSectionBlock, setActiveSectionBlock] = useState<{
    match: SectionHeadingMatch;
    pos: { top: number; left: number };
    linePos: { top: number; left: number; width: number };
    isLastBlock: boolean;
    canAddBlock: boolean;
    canMoveUp: boolean;
    canMoveDown: boolean;
  } | null>(null);

  // Add Section popup modal state (triggered from after-section "+" line or top bar)
  const [hoveringDivider, setHoveringDivider] = useState(false);
  const [addSectionModal, setAddSectionModal] = useState<{
    open: boolean;
    afterSectionId?: ResumeSectionId;
    afterSectionLabel?: string;
  }>({ open: false });

  // Inline AI suggestions state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiProvider, setAiProvider] = useState<string | null>(null);
  const [aiTone, setAiTone] = useState<AiTone>('metrics');
  const aiReqIdRef = useRef(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const sectionBarRef = useRef<HTMLDivElement>(null);
  const sectionLineRef = useRef<HTMLDivElement>(null);
  const hoverPopupRef = useRef<HTMLDivElement>(null);
  const activeElRef = useRef<HTMLElement | null>(null);
  const activeSectionElRef = useRef<HTMLElement | null>(null);
  const activeItemElRef = useRef<HTMLElement | null>(null);
  const activeEditingItemRef = useRef<HTMLElement | null>(null);
  const activeHeadingElRef = useRef<HTMLElement | null>(null);
  const activeContainerElRef = useRef<HTMLElement | null>(null);
  const activeTargetRef = useRef<CanvasEditTarget | null>(null);
  const aiOpenRef = useRef<boolean>(false);
  const hoverHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sectionHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingBlurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeAbortRef = useRef<AbortController | null>(null);
  const draftValueRef = useRef<{ id: string; text: string; html: string } | null>(null);
  const resumeRef = useRef<ResumeData>(resume);

  useEffect(() => {
    resumeRef.current = resume;
  }, [resume]);

  const displayResume = useMemo(
    () => (enabled ? applyCanvasPlaceholders(resume) : resume),
    [enabled, resume]
  );

  useEffect(() => {
    activeTargetRef.current = activeTarget;
  }, [activeTarget]);

  useEffect(() => {
    aiOpenRef.current = aiOpen;
  }, [aiOpen]);

  // All live ATS issues derived from analyzeResumeAts (critical first, then recommended/warning)
  const coachIssues = useMemo(() => {
    const report = analyzeResumeAts(resume);
    return (report.suggestions || [])
      .filter((s) => s.severity !== 'good')
      .sort((a, b) => {
        const rank = (sev: string) => (sev === 'critical' ? 0 : sev === 'warning' ? 1 : 2);
        return rank(a.severity) - rank(b.severity);
      });
  }, [resume]);

  const criticalIssueCount = useMemo(
    () => coachIssues.filter((s) => s.severity === 'critical').length,
    [coachIssues]
  );

  const currentIssue = coachIssues.length > 0 ? coachIssues[tipIndex % coachIssues.length] : null;

  const clearSectionAndContainerHighlights = useCallback(() => {
    if (activeSectionElRef.current) {
      activeSectionElRef.current.removeAttribute('data-canvas-active-section');
      activeSectionElRef.current = null;
    }
    if (activeHeadingElRef.current) {
      activeHeadingElRef.current.removeAttribute('data-canvas-active-heading');
      activeHeadingElRef.current = null;
    }
    if (activeContainerElRef.current) {
      activeContainerElRef.current.removeAttribute('data-canvas-active-container');
      activeContainerElRef.current = null;
    }
    if (activeEditingItemRef.current) {
      activeEditingItemRef.current.removeAttribute('data-canvas-active-item');
      activeEditingItemRef.current = null;
    }
  }, []);

  // Clean up any active contentEditable node smoothly while preserving rich-text element types
  const cleanupInlineElement = useCallback(
    (commit: boolean) => {
      if (pendingBlurTimerRef.current) {
        clearTimeout(pendingBlurTimerRef.current);
        pendingBlurTimerRef.current = null;
      }
      if (activeAbortRef.current) {
        activeAbortRef.current.abort();
        activeAbortRef.current = null;
      }
      draftValueRef.current = null;
      clearSectionAndContainerHighlights();
      const el = activeElRef.current;
      const target = activeTargetRef.current;
      if (!el) return;

      const nextPlain = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const isRichTarget = Boolean(
        target && (target.multiline || /<[a-z][\s\S]*>/i.test(target.value))
      );
      const nextValue = isRichTarget
        ? sanitizeRichHtml(el.innerHTML, nextPlain)
        : nextPlain;

      el.removeAttribute('contenteditable');
      el.removeAttribute('data-canvas-inline-editing');
      el.removeAttribute('data-placeholder');
      el.removeAttribute('data-canvas-empty');
      activeElRef.current = null;

      if (target && isPlaceholderText(target.value)) {
        if (!nextPlain || isPlaceholderText(nextPlain)) {
          el.textContent = target.value;
          el.setAttribute('data-canvas-placeholder', 'true');
          return;
        }
      }

      if (commit && target && nextValue !== target.value.trim()) {
        onChange(target.applyValue(resumeRef.current, nextValue));
      }
    },
    [onChange, clearSectionAndContainerHighlights]
  );

  // Clear active section DOM highlight whenever activeSectionBlock closes
  useEffect(() => {
    if (!activeSectionBlock) {
      if (activeSectionElRef.current) {
        activeSectionElRef.current.removeAttribute('data-canvas-active-section');
        activeSectionElRef.current = null;
      }
      if (activeHeadingElRef.current) {
        activeHeadingElRef.current.removeAttribute('data-canvas-active-heading');
        activeHeadingElRef.current = null;
      }
    }
  }, [activeSectionBlock]);

  // Clear inline & hover state if canvas mode turns off
  useEffect(() => {
    if (!enabled) {
      cleanupInlineElement(false);
      setActiveTarget(null);
      setActiveSectionBlock(null);
      setHoverIssue(null);
      setAiOpen(false);
    }
  }, [enabled, cleanupInlineElement]);

  // Apply non-destructive CSS highlight classes + data attributes for instant hover popups
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const doc = root.querySelector('#a4-resume-document');
    if (!doc) return;

    const cssHighlights =
      typeof window !== 'undefined' &&
      'CSS' in window &&
      'highlights' in window.CSS &&
      typeof Highlight !== 'undefined'
        ? (window.CSS as unknown as { highlights: Map<string, Highlight> }).highlights
        : null;

    const addInlineRanges = (el: HTMLElement, phrase: string, bucket: Range[]) => {
      if (!cssHighlights || !phrase) return false;
      const needle = phrase.toLowerCase();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let found = false;
      let textNode = walker.nextNode() as Text | null;
      while (textNode) {
        const val = textNode.nodeValue || '';
        const lower = val.toLowerCase();
        let idx = lower.indexOf(needle);
        while (idx !== -1) {
          try {
            const range = document.createRange();
            range.setStart(textNode, idx);
            range.setEnd(textNode, idx + phrase.length);
            bucket.push(range);
            found = true;
          } catch {
            // Skip invalid text range offsets
          }
          idx = lower.indexOf(needle, idx + phrase.length);
        }
        textNode = walker.nextNode() as Text | null;
      }
      return found;
    };

    const clearAll = () => {
      if (cssHighlights) {
        cssHighlights.delete('canvas-spelling');
        cssHighlights.delete('canvas-weak');
      }
      doc
        .querySelectorAll('.canvas-hl-weak, .canvas-hl-metric, .canvas-hl-empty, .canvas-hl-inline-only, [data-canvas-placeholder], [data-section-issue-label]')
        .forEach((node) => {
          node.classList.remove('canvas-hl-weak', 'canvas-hl-metric', 'canvas-hl-empty', 'canvas-hl-inline-only');
          node.removeAttribute('data-canvas-placeholder');
          node.removeAttribute('data-hl-kind');
          node.removeAttribute('data-hl-title');
          node.removeAttribute('data-hl-reason');
          node.removeAttribute('data-hl-fix');
          node.removeAttribute('data-section-issue-label');
          node.removeAttribute('data-section-issue-severity');
          node.removeAttribute('data-section-issue-title');
          node.removeAttribute('data-section-issue-reason');
        });
    };

    let rafId: number | null = null;
    const runAnnotations = () => {
      clearAll();
      if (!enabled) return;

      const spellingRanges: Range[] = [];
      const weakRanges: Range[] = [];
      const annotatedIds = new Set<string>();
      const candidates = doc.querySelectorAll('h1, h2, h3, h4, p, li, span, div, a, td, th');
      candidates.forEach((node) => {
        const el = node as HTMLElement;
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text || text.length < 2) return;

        // Never mute section headings (e.g. "CORE COMPETENCIES") as placeholder text
        if (/^H[1-6]$/.test(el.tagName) && matchSectionHeading(text)) return;

        // Prefer the deepest/most specific element that matches the field text
        const hasMatchingChild = Array.from(el.querySelectorAll('span, p, li, a, div')).some((child) => {
          const cText = (child.textContent || '').replace(/\s+/g, ' ').trim();
          return cText === text;
        });
        if (hasMatchingChild) return;

        const target = matchCanvasTarget(text, displayResume);
        const isPh = isPlaceholderText(text) || Boolean(target && isPlaceholderText(target.value));

        if (isPh) {
          el.setAttribute('data-canvas-placeholder', 'true');
          if (highlightsOn) {
            const lower = text.toLowerCase();
            const isRolePlaceholder =
              Boolean(el.closest('[data-ghost-role="true"]')) ||
              /^(target job title|the role you are applying for\?)$/i.test(text);

            let issueTitle = '';
            let issueReason = '';

            if (isRolePlaceholder && !isValidJobRole(resumeRef.current.personalInfo?.jobTitle)) {
              issueTitle = 'Missing Job Title';
              issueReason =
                'Required for ATS role matching and AI suggestions. Click to enter your target job title.';
            } else if (/^your name$/i.test(text)) {
              issueTitle = 'Missing Full Name';
              issueReason = 'Enter your full name so recruiters can identify your resume.';
            } else if (/(^email$|you@example\.com)/i.test(lower)) {
              issueTitle = 'Missing Email Address';
              issueReason = 'Required so recruiters and ATS portals can reach you.';
            } else if (/(^phone$|\+1 \(555\))/i.test(lower)) {
              issueTitle = 'Missing Phone Number';
              issueReason = 'Add a reachable phone number with country code.';
            } else if (/^(location|city,\s*(state|country))$/i.test(lower)) {
              issueTitle = 'Missing Location';
              issueReason = 'ATS searches often filter candidates by city or region.';
            } else if (/linkedin/i.test(lower)) {
              issueTitle = 'Missing LinkedIn URL';
              issueReason = 'Add your LinkedIn profile URL to boost recruiter trust.';
            } else if (/github\.com\/username/i.test(lower)) {
              issueTitle = 'Missing Project Link';
              issueReason = 'Add a live demo or repository URL, or remove the link.';
            } else if (/(write a brief|professional summary|summary here)/i.test(lower)) {
              issueTitle = 'Missing Summary';
              issueReason = 'Add a 2–3 sentence pitch naming your target role and key impact.';
            } else if (/^(role title|title|job title)$/i.test(lower)) {
              issueTitle = 'Missing Role Title';
              issueReason = 'Enter your specific role title for this entry.';
            } else if (/(company name|organization name)/i.test(lower)) {
              issueTitle = 'Missing Organization';
              issueReason = 'Enter the employer or organization name.';
            } else if (/(degree|school or university|university name)/i.test(lower)) {
              issueTitle = 'Missing Education Detail';
              issueReason = 'Replace this placeholder with your degree or institution name.';
            } else if (/(award title|issuing organization|certificate name|test name|score)/i.test(lower)) {
              issueTitle = 'Missing Credential Detail';
              issueReason = 'Fill in the real title, issuer, or score for this entry.';
            } else if (/(highlight your accomplishments|delivered measurable impact|add summary or achievement)/i.test(lower)) {
              issueTitle = 'Add Real Accomplishment';
              issueReason = 'Replace this sample line with a specific result and metric.';
            } else if (/^(skill|new skill|skill \d+|tag \d+)$/i.test(lower)) {
              issueTitle = 'Missing Skill';
              issueReason = 'Replace this placeholder with a real skill relevant to your role.';
            } else if (/(date period|start\s*[-–]\s*end)/i.test(lower)) {
              issueTitle = 'Missing Dates';
              issueReason = 'Click to pick start and end dates from the calendar.';
            }

            if (issueTitle) {
              el.classList.add('canvas-hl-weak');
              el.setAttribute('data-hl-kind', 'weak');
              el.setAttribute('data-hl-title', issueTitle);
              el.setAttribute('data-hl-reason', issueReason);
            } else {
              el.classList.add('canvas-hl-empty');
              el.setAttribute('data-hl-kind', 'empty');
              el.setAttribute('data-hl-title', 'Missing detail');
              el.setAttribute('data-hl-reason', 'Click to replace this placeholder with your own.');
            }
          }
          return;
        }

        if (!target) return;
        // Avoid highlighting both an outer container and its inner span for the same real-data field
        if (annotatedIds.has(target.id)) return;
        annotatedIds.add(target.id);

        if (!highlightsOn || target.skipSpellCheck) return;

        const grammar = checkGrammar(target.value);
        if (grammar.issues.length > 0) {
          const firstIssue = grammar.issues[0];
          let matchedInline = false;
          for (const iss of grammar.issues) {
            if (!iss.originalText) continue;
            const targetBucket = iss.category === 'spelling' ? spellingRanges : weakRanges;
            if (addInlineRanges(el, iss.originalText, targetBucket)) {
              matchedInline = true;
            }
          }
          el.classList.add(matchedInline ? 'canvas-hl-inline-only' : 'canvas-hl-weak');
          el.setAttribute('data-hl-kind', 'weak');
          el.setAttribute(
            'data-hl-title',
            firstIssue.category === 'spelling' ? 'Spelling error' : 'Writing issue'
          );
          el.setAttribute(
            'data-hl-reason',
            firstIssue.suggestedText
              ? `"${firstIssue.originalText}" → "${firstIssue.suggestedText}" (${firstIssue.explanation})`
              : firstIssue.explanation || 'Consider tightening this phrasing for clarity.'
          );
          if (grammar.cleanText && grammar.cleanText !== target.value) {
            el.setAttribute('data-hl-fix', grammar.cleanText);
          }
          return;
        }

        if (target.isHighlightBullet || target.isSummary) {
          const weakMatch = target.value.match(WEAK_PHRASE_REGEX);
          if (weakMatch) {
            const matchedInline = addInlineRanges(el, weakMatch[0], weakRanges);
            el.classList.add(matchedInline ? 'canvas-hl-inline-only' : 'canvas-hl-weak');
            el.setAttribute('data-hl-kind', 'weak');
            el.setAttribute('data-hl-title', 'Weak phrasing');
            el.setAttribute(
              'data-hl-reason',
              `Replace "${weakMatch[0]}" with a stronger action verb.`
            );
            return;
          }
        }

        if (target.isHighlightBullet && target.value.length >= 12 && !METRIC_REGEX.test(target.value)) {
          el.classList.add('canvas-hl-metric');
          el.setAttribute('data-hl-kind', 'metric');
          el.setAttribute('data-hl-title', 'Add a metric');
          el.setAttribute(
            'data-hl-reason',
            'Add a number, %, or timeframe to show measurable impact.'
          );
        }
      });

      if (cssHighlights) {
        if (spellingRanges.length > 0) {
          cssHighlights.set('canvas-spelling', new Highlight(...spellingRanges));
        }
        if (weakRanges.length > 0) {
          cssHighlights.set('canvas-weak', new Highlight(...weakRanges));
        }
      }

      // Attach inline section-level ATS issue badges directly on Canvas sections (no modal/sidebar)
      if (highlightsOn && coachIssues.length > 0) {
        const grouped = new Map<string, typeof coachIssues>();
        for (const issue of coachIssues) {
          let secId = '';
          if (issue.category === 'contact') secId = '__header__';
          else if (issue.category === 'summary') secId = 'summary';
          else if (issue.sectionKey && issue.sectionKey !== 'review') secId = issue.sectionKey;
          if (!secId) continue;
          const arr = grouped.get(secId) || [];
          arr.push(issue);
          grouped.set(secId, arr);
        }

        grouped.forEach((issues, secId) => {
          const sectionEl =
            secId === '__header__'
              ? (doc.querySelector('[data-ghost-header="true"]') as HTMLElement | null)
              : (doc.querySelector(`[data-ghost-section="${secId}"]`) as HTMLElement | null);
          if (!sectionEl) return;
          const critCount = issues.filter((i) => i.severity === 'critical').length;
          const severity = critCount > 0 ? 'critical' : 'recommended';
          const label =
            critCount > 0
              ? `⚠ ${critCount} critical${issues.length > critCount ? ` · ${issues.length - critCount} tip` : ''}`
              : `${issues.length} ${issues.length === 1 ? 'tip' : 'tips'}`;
          const sectionIssueTitle = `${secId === '__header__' ? 'Header' : secId.charAt(0).toUpperCase() + secId.slice(1)} (${issues.length} ${issues.length === 1 ? 'issue' : 'issues'})`;
          const sectionIssueReason = issues
            .map((i) => `• ${i.title}\n  ${i.fixHint || i.description}`)
            .join('\n\n');
          sectionEl.setAttribute('data-section-issue-label', label);
          sectionEl.setAttribute('data-section-issue-severity', severity);
          sectionEl.setAttribute('data-section-issue-title', sectionIssueTitle);
          sectionEl.setAttribute('data-section-issue-reason', sectionIssueReason);
          // Attach hover metadata to section heading if it isn't already highlighted
          const headingEl =
            secId === '__header__'
              ? (sectionEl.querySelector('[data-ghost-role="true"], h1') as HTMLElement | null)
              : (sectionEl.querySelector('h2, h3, .rb-sh') as HTMLElement | null);
          if (headingEl && !headingEl.hasAttribute('data-hl-kind')) {
            headingEl.setAttribute('data-hl-kind', 'weak');
            headingEl.setAttribute('data-hl-title', sectionIssueTitle);
            headingEl.setAttribute('data-hl-reason', sectionIssueReason);
          }
        });
      }
    };

    runAnnotations();
    if (!enabled) return;

    const observer = new MutationObserver(() => {
      if (activeElRef.current) return;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        runAnnotations();
      });
    });
    observer.observe(doc, { childList: true, subtree: true, characterData: true });

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (cssHighlights) {
        cssHighlights.delete('canvas-spelling');
        cssHighlights.delete('canvas-weak');
      }
    };
  }, [enabled, highlightsOn, displayResume, coachIssues]);

  // Global keyboard & outside click handling
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cleanupInlineElement(true);
        setActiveTarget(null);
        setActiveSectionBlock(null);
        setHoverIssue(null);
        setAiOpen(false);
      }
    };
    const handleMouseDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (
        (!sectionBarRef.current || !sectionBarRef.current.contains(t)) &&
        (!sectionLineRef.current || !sectionLineRef.current.contains(t)) &&
        !t.closest('#a4-resume-document')
      ) {
        setActiveSectionBlock(null);
      }
      if (
        (!toolbarRef.current || !toolbarRef.current.contains(t)) &&
        !t.closest('#a4-resume-document')
      ) {
        cleanupInlineElement(true);
        setActiveTarget(null);
        setAiOpen(false);
      }
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [cleanupInlineElement]);

  const computeToolbarRect = useCallback(
    (
      editNode: HTMLElement | null,
      itemWrap: HTMLElement | null,
      sectionWrap: HTMLElement | null
    ): DOMRect | null => {
      const targetEl = itemWrap || sectionWrap || editNode;
      if (!targetEl || !targetEl.isConnected) return null;
      const baseRect = targetEl.getBoundingClientRect();

      if (sectionWrap && sectionWrap.isConnected) {
        const secRect = sectionWrap.getBoundingClientRect();
        const items = Array.from(sectionWrap.querySelectorAll('[data-ghost-item]'));
        const isFirstOrSingle = !itemWrap || items.length === 0 || items[0] === itemWrap;
        if (isFirstOrSingle) {
          // Sit above the section heading so the toolbar never covers the heading
          return new DOMRect(
            baseRect.left,
            Math.min(baseRect.top, secRect.top),
            secRect.width,
            baseRect.height
          );
        }
      }
      return baseRect;
    },
    []
  );

  const positionFloatingBar = useCallback((rect: DOMRect) => {
    const barWidth = rect.width > 180 ? Math.max(300, Math.min(440, rect.width + 12)) : 420;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

    const left = Math.max(16, Math.min(rect.left, vw - barWidth - 20));
    // Flip cleanly below the active element when near the top navbar so the toolbar never obscures it
    const flipBelow = rect.top < 158 && rect.bottom + 56 < vh;
    const placement: 'above' | 'below' = flipBelow ? 'below' : 'above';
    const top = flipBelow ? Math.min(vh - 56, rect.bottom + 10) : Math.max(108, rect.top - 10);
    setToolbarPos({ top, left, maxWidth: barWidth, placement });
  }, []);

  const positionHoverPopup = useCallback((rect: DOMRect) => {
    const popWidth = 280;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

    const left = Math.max(16, Math.min(rect.left, vw - popWidth - 20));
    const preferAbove = rect.top - 86;
    const top = preferAbove > 110 ? preferAbove : Math.min(vh - 110, rect.bottom + 6);
    return { top, left };
  }, []);

  // Keep floating toolbars & divider line synced with their target section/block on scroll or resize
  const hasActiveTarget = Boolean(activeTarget);
  const hasActiveSectionBlock = Boolean(activeSectionBlock);
  const hasHoverIssue = Boolean(hoverIssue);

  useEffect(() => {
    if (!enabled) return;
    if (!hasActiveTarget && !hasActiveSectionBlock && !hasHoverIssue) return;

    let rafId: number | null = null;
    const syncPositions = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (hasActiveTarget) {
          let editEl = activeElRef.current;
          if ((!editEl || !editEl.isConnected) && activeTargetRef.current) {
            const docEl = containerRef.current?.querySelector('#a4-resume-document');
            if (docEl) {
              const found = Array.from(
                docEl.querySelectorAll('h1, h2, h3, h4, p, li, span, div, a, td, th')
              ).find(
                (n) =>
                  matchCanvasTarget(n.textContent || '', displayResume)?.id ===
                  activeTargetRef.current?.id
              ) as HTMLElement | undefined;
              if (found) {
                editEl = found;
                activeElRef.current = found;
                activeEditingItemRef.current = found.closest('[data-ghost-item]') as HTMLElement | null;
                activeContainerElRef.current = (found.closest('[data-ghost-section]') ||
                  found.closest('section')) as HTMLElement | null;
              }
            }
          }
          const rect = computeToolbarRect(
            editEl,
            activeEditingItemRef.current,
            activeContainerElRef.current
          );
          if (rect) {
            positionFloatingBar(rect);
          }
        }
        if (hasActiveSectionBlock && activeSectionElRef.current?.isConnected) {
          const rect = activeSectionElRef.current.getBoundingClientRect();
          const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
          const left = Math.max(16, Math.min(rect.right - 200, vw - 220));
          const top = Math.max(108, rect.top - 18);
          const linePos = {
            top: rect.bottom + 5,
            left: Math.max(8, rect.left - 8),
            width: rect.width + 16,
          };
          setActiveSectionBlock((prev) => (prev ? { ...prev, pos: { top, left }, linePos } : null));
        }
        if (hasHoverIssue) {
          setHoverIssue((prev) => {
            if (!prev || !prev.element.isConnected) return prev;
            return { ...prev, pos: positionHoverPopup(prev.element.getBoundingClientRect()) };
          });
        }
      });
    };

    window.addEventListener('scroll', syncPositions, { capture: true, passive: true });
    window.addEventListener('resize', syncPositions, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncPositions, { capture: true });
      window.removeEventListener('resize', syncPositions);
    };
  }, [
    enabled,
    hasActiveTarget,
    hasActiveSectionBlock,
    hasHoverIssue,
    displayResume,
    computeToolbarRect,
    positionFloatingBar,
    positionHoverPopup,
  ]);

  const handleFetchAiSuggestions = useCallback(
    async (target: CanvasEditTarget, toneOverride?: AiTone, forceFresh = false) => {
      const toneToUse = toneOverride || aiTone;
      if (toneOverride) setAiTone(toneOverride);
      setAiOpen(true);

      // Strict hard gate: require a real Job Title in the resume header before ANY AI generation
      if (!isValidJobRole(resumeRef.current.personalInfo?.jobTitle)) {
        setAiLoading(false);
        setAiProvider(null);
        setAiSuggestions([
          'Please enter your Job Title in the resume header first before generating AI suggestions.',
        ]);
        showToast('Add your Job Title first');
        return;
      }

      const reqId = ++aiReqIdRef.current;
      setAiLoading(true);
      const currentText =
        (activeElRef.current?.textContent || '').replace(/\s+/g, ' ').trim() || target.value;

      // Instant local rewrite of the user's existing text (fixes typos + upgrades passive verbs)
      const localSuggestions: string[] = [];
      const grammarFixed = checkGrammar(currentText).cleanText;
      if (grammarFixed && grammarFixed !== currentText) {
        localSuggestions.push(grammarFixed);
      }
      if (WEAK_PHRASE_REGEX.test(currentText)) {
        const upgraded = currentText
          .replace(/\bresponsible for\b/gi, 'Led')
          .replace(/\bworked on\b/gi, 'Built')
          .replace(/\bhelped with\b/gi, 'Supported')
          .replace(/\bassisted with\b/gi, 'Collaborated on')
          .replace(/\bduties included\b/gi, 'Delivered');
        if (upgraded && upgraded !== currentText && !localSuggestions.includes(upgraded)) {
          localSuggestions.push(upgraded);
        }
      }

      const section =
        target.aiContext?.section || (target.isSummary ? 'summary' : 'experience');
      const req = buildAiRequestFromContext({
        resume: resumeRef.current,
        section,
        entryTitle: target.aiContext?.entryTitle,
        company: target.aiContext?.company,
        organization: target.aiContext?.organization,
        projectName: target.aiContext?.projectName,
        dates: target.aiContext?.dates,
        technologies: target.aiContext?.technologies,
        siblingBullets: target.aiContext?.siblingBullets,
        customSectionType: target.aiContext?.customSectionType,
        existingContent: currentText,
        tone: toneToUse,
        forceFresh,
      });

      // Hard gate: never generate without a real job role entered
      if (!isValidJobRole(req.targetRole)) {
        setAiLoading(false);
        setAiProvider(null);
        setAiSuggestions([
          'Please enter your target job role in the resume header first to get tailored AI suggestions.',
        ]);
        showToast('Enter your target job role first');
        return;
      }

      try {
        const resp = await aiSuggestionService.generateSuggestions(req);
        if (reqId !== aiReqIdRef.current) return;
        const merged = [...localSuggestions, ...(resp.suggestions || [])].filter(
          (item, idx, arr) => item && item !== currentText && arr.indexOf(item) === idx
        );
        setAiProvider(resp.provider || 'gemini');
        setAiSuggestions(merged.slice(0, 4));
      } catch {
        if (reqId !== aiReqIdRef.current) return;
        const fallback = getSectionFallbackSuggestions(req);
        setAiProvider('heuristic');
        setAiSuggestions(localSuggestions.length > 0 ? [...localSuggestions, ...fallback].slice(0, 4) : fallback);
      } finally {
        if (reqId === aiReqIdRef.current) setAiLoading(false);
      }
    },
    []
  );

  const activateInlineElement = useCallback(
    (
      cursor: HTMLElement,
      matched: CanvasEditTarget,
      autoSuggest = false,
      clickCoords?: { x: number; y: number }
    ) => {
      if (pendingBlurTimerRef.current) {
        clearTimeout(pendingBlurTimerRef.current);
        pendingBlurTimerRef.current = null;
      }
      if (activeAbortRef.current) {
        activeAbortRef.current.abort();
        activeAbortRef.current = null;
      }
      setHoverIssue(null);

      // If element wraps an SVG icon, drill down to its text span if possible so icon isn't deleted
      let editNode: HTMLElement = cursor;
      if (editNode.querySelector('svg')) {
        const innerSpan = Array.from(editNode.querySelectorAll('span')).find(
          (sp) => (sp.textContent || '').replace(/\s+/g, ' ').trim().length > 0
        ) as HTMLElement | undefined;
        if (innerSpan) {
          editNode = innerSpan;
        }
      }

      // Enable true in-place contentEditable on the clicked DOM element
      if (matched.isHrefLabel) {
        editNode.textContent = matched.value;
      }
      const isPh =
        isPlaceholderText(editNode.textContent || '') || isPlaceholderText(matched.value);
      if (isPh) {
        const ph = matched.value || (editNode.textContent || '').trim();
        editNode.setAttribute('data-placeholder', ph);
        editNode.setAttribute('data-canvas-empty', 'true');
        editNode.removeAttribute('data-canvas-placeholder');
        editNode.textContent = '';
      } else {
        editNode.setAttribute('data-placeholder', matched.placeholder || matched.label);
        if (!(editNode.textContent || '').trim()) {
          editNode.setAttribute('data-canvas-empty', 'true');
        }
      }
      editNode.contentEditable = 'true';
      editNode.setAttribute('data-canvas-inline-editing', 'true');
      activeElRef.current = editNode;

      // Subtle highlight on the enclosing section container & active entry card while editing
      const sectionWrap = (editNode.closest('[data-ghost-section]') ||
        editNode.closest('section')) as HTMLElement | null;
      if (sectionWrap) {
        sectionWrap.setAttribute('data-canvas-active-container', 'true');
        activeContainerElRef.current = sectionWrap;
      }
      const itemWrap = editNode.closest('[data-ghost-item]') as HTMLElement | null;
      if (itemWrap) {
        itemWrap.setAttribute('data-canvas-active-item', 'true');
        activeEditingItemRef.current = itemWrap;
      }

      const controller = new AbortController();
      activeAbortRef.current = controller;

      const onBlur = () => {
        if (activeElRef.current !== editNode) return;
        if (pendingBlurTimerRef.current) {
          clearTimeout(pendingBlurTimerRef.current);
        }
        pendingBlurTimerRef.current = setTimeout(() => {
          pendingBlurTimerRef.current = null;
          if (activeElRef.current !== editNode) return;
          if (
            aiOpenRef.current ||
            (document.activeElement && toolbarRef.current?.contains(document.activeElement))
          ) {
            return;
          }
          cleanupInlineElement(true);
          setActiveTarget(null);
          setAiOpen(false);
        }, 120);
      };

      const onKeyDown = (ke: KeyboardEvent) => {
        if ((ke.ctrlKey || ke.metaKey) && ke.key.toLowerCase() === 'a') {
          ke.preventDefault();
          const sel = window.getSelection();
          if (sel) {
            const range = document.createRange();
            range.selectNodeContents(editNode);
            sel.removeAllRanges();
            sel.addRange(range);
          }
          return;
        }
        if (ke.key === 'Enter' && matched.onAddBullet && !ke.shiftKey && !matched.id.endsWith('-all')) {
          ke.preventDefault();
          const currentPlain = (editNode.textContent || '').replace(/\s+/g, ' ').trim();
          const updated = matched.applyValue(resumeRef.current, currentPlain);
          const merged = { ...resumeRef.current, ...updated };
          const withNewBullet = matched.onAddBullet(merged);
          onChange({ ...updated, ...withNewBullet });
          cleanupInlineElement(false);
          setActiveTarget(null);
          setAiOpen(false);
          return;
        }
        if (ke.key === 'Backspace' || ke.key === 'Delete') {
          const isEmpty = !(editNode.textContent || '').trim();
          if (isEmpty) {
            if (
              ke.key === 'Backspace' &&
              matched.onDeleteBullet &&
              !isPlaceholderText(matched.value)
            ) {
              const parentItem = editNode.closest('[data-ghost-item]');
              const bulletCount = parentItem ? parentItem.querySelectorAll('[data-ghost-bullet]').length : 0;
              if (bulletCount > 1) {
                ke.preventDefault();
                cleanupInlineElement(false);
                onChange(matched.onDeleteBullet(resumeRef.current));
                setActiveTarget(null);
                setAiOpen(false);
                return;
              }
            }
            // Keep placeholder node intact when empty
            ke.preventDefault();
            editNode.setAttribute('data-canvas-empty', 'true');
            return;
          }
        }
        if (ke.key === 'Tab') {
          ke.preventDefault();
          const docRoot = containerRef.current?.querySelector('#a4-resume-document');
          const currentId = matched.id;
          const lastRect = editNode.getBoundingClientRect();
          const stepDir = ke.shiftKey ? -1 : 1;
          cleanupInlineElement(true);
          setActiveTarget(null);
          setAiOpen(false);
          if (docRoot) {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                const latestDisplay = applyCanvasPlaceholders(resumeRef.current);
                const allLeaves = Array.from(
                  docRoot.querySelectorAll('h1, h2, h3, h4, p, li, span, div, a, td, th')
                ) as HTMLElement[];
                const entries: Array<{ el: HTMLElement; target: CanvasEditTarget }> = [];
                const seenIds = new Set<string>();
                for (const node of allLeaves) {
                  const t = (node.textContent || '').replace(/\s+/g, ' ').trim();
                  if (!t || (/^H[1-6]$/.test(node.tagName) && matchSectionHeading(t))) continue;
                  const hasChildSame = Array.from(node.querySelectorAll('span, p, li, a, div')).some(
                    (ch) => (ch.textContent || '').replace(/\s+/g, ' ').trim() === t
                  );
                  if (hasChildSame) continue;
                  const prefSec =
                    node.closest('[data-ghost-section]')?.getAttribute('data-ghost-section') || undefined;
                  const prefCustomId =
                    node.closest('[data-ghost-section="customSections"]')?.getAttribute('data-custom-section-id') || undefined;
                  const href = node.getAttribute('href') || undefined;
                  const m = matchCanvasTarget(t, latestDisplay, href, prefSec, prefCustomId);
                  if (m && !seenIds.has(m.id)) {
                    seenIds.add(m.id);
                    entries.push({ el: node, target: m });
                  }
                }
                let curIdx = entries.findIndex((entry) => entry.target.id === currentId);
                let nextEntry = curIdx >= 0 ? entries[curIdx + stepDir] : undefined;
                if (!nextEntry && entries.length > 0) {
                  if (stepDir > 0) {
                    nextEntry = entries.find((entry) => {
                      const r = entry.el.getBoundingClientRect();
                      return r.top > lastRect.bottom - 4 || (Math.abs(r.top - lastRect.top) < 8 && r.left > lastRect.right - 2);
                    });
                  } else {
                    const rev = [...entries].reverse();
                    nextEntry = rev.find((entry) => {
                      const r = entry.el.getBoundingClientRect();
                      return r.bottom < lastRect.top + 4 || (Math.abs(r.top - lastRect.top) < 8 && r.right < lastRect.left + 2);
                    });
                  }
                }
                if (nextEntry) {
                  activateInlineElement(nextEntry.el, nextEntry.target, false);
                }
              });
            });
          }
          return;
        }
        if (ke.key === 'Enter' && !matched.multiline) {
          ke.preventDefault();
          cleanupInlineElement(true);
          setActiveTarget(null);
          setAiOpen(false);
        }
      };

      const onInput = () => {
        const plain = (editNode.textContent || '').replace(/\u00A0/g, ' ').trim();
        draftValueRef.current = { id: matched.id, text: plain, html: editNode.innerHTML };
        if (plain.length > 0) {
          editNode.removeAttribute('data-canvas-empty');
        } else {
          if (editNode.innerHTML !== '') {
            editNode.innerHTML = '';
          }
          editNode.setAttribute('data-canvas-empty', 'true');
          const sel = window.getSelection();
          if (sel) {
            const range = document.createRange();
            range.setStart(editNode, 0);
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
      };

      editNode.addEventListener('blur', onBlur, { once: true, signal: controller.signal });
      editNode.addEventListener('keydown', onKeyDown, { signal: controller.signal });
      editNode.addEventListener('input', onInput, { signal: controller.signal });

      const rect = computeToolbarRect(editNode, itemWrap, sectionWrap) || editNode.getBoundingClientRect();
      positionFloatingBar(rect);
      setActiveTarget(matched);
      setAiSuggestions([]);
      editNode.focus();
      if (isPh || !(editNode.textContent || '').trim()) {
        const sel = window.getSelection();
        if (sel) {
          const range = document.createRange();
          range.setStart(editNode, 0);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }

      // Place caret at the exact clicked point when editing real text, or at end on Tab
      if (!isPh) {
        if (clickCoords && typeof document.caretRangeFromPoint === 'function') {
          const range = document.caretRangeFromPoint(clickCoords.x, clickCoords.y);
          if (range && editNode.contains(range.startContainer)) {
            const sel = window.getSelection();
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(range);
            }
          }
        } else if (!clickCoords) {
          const sel = window.getSelection();
          if (sel) {
            const range = document.createRange();
            range.selectNodeContents(editNode);
            range.collapse(false);
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
      }

      if (autoSuggest) {
        handleFetchAiSuggestions(matched);
      }
    },
    [cleanupInlineElement, handleFetchAiSuggestions]
  );

  const ADDABLE_SECTION_IDS = useMemo(
    () =>
      new Set<ResumeSectionId>([
        'experience',
        'education',
        'projects',
        'skills',
        'certifications',
        'internships',
        'languages',
        'awards',
        'achievements',
        'courses',
        'publications',
        'research',
        'volunteer',
        'leadership',
        'customSections',
      ]),
    []
  );

  const buildSectionBlockState = (
    sectionWrap: HTMLElement,
    headingMatch: SectionHeadingMatch,
    rawTarget?: HTMLElement | null
  ) => {
    const rect = sectionWrap.getBoundingClientRect();
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const left = Math.max(16, Math.min(rect.right - 200, vw - 220));
    const top = Math.max(108, rect.top - 18);
    const linePos = {
      top: rect.bottom + 5,
      left: Math.max(8, rect.left - 8),
      width: rect.width + 16,
    };

    const items = Array.from(sectionWrap.querySelectorAll('[data-ghost-item]')) as HTMLElement[];
    const hoveredItem = rawTarget?.closest('[data-ghost-item]') as HTMLElement | null;
    const isLastBlock =
      items.length === 0 || !hoveredItem || items[items.length - 1] === hoveredItem;
    const canAddBlock = ADDABLE_SECTION_IDS.has(headingMatch.sectionId);

    const siblings = sectionWrap.parentElement
      ? Array.from(sectionWrap.parentElement.children).filter((c) =>
          c.hasAttribute('data-ghost-section')
        )
      : [];
    const siblingIdx = siblings.indexOf(sectionWrap);
    const canMoveUp = siblingIdx === -1 ? true : siblingIdx > 0;
    const canMoveDown = siblingIdx === -1 ? true : siblingIdx < siblings.length - 1;

    return {
      match: headingMatch,
      pos: { top, left },
      linePos,
      isLastBlock,
      canAddBlock,
      canMoveUp,
      canMoveDown,
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rawTarget = e.target as HTMLElement | null;
    if (!rawTarget) return;

    const docEl = rawTarget.closest('#a4-resume-document');
    if (!docEl) return;

    // Click on a floating right-margin section issue pill (::after pseudo-element) → show solution card
    const issueSectionEl = rawTarget.closest('[data-section-issue-label]') as HTMLElement | null;
    if (issueSectionEl) {
      const sRect = issueSectionEl.getBoundingClientRect();
      if (e.clientX >= sRect.right + 36 && e.clientY >= sRect.top - 8 && e.clientY <= sRect.top + 32) {
        e.preventDefault();
        e.stopPropagation();
        if (hoverHideTimerRef.current) {
          clearTimeout(hoverHideTimerRef.current);
          hoverHideTimerRef.current = null;
        }
        const title = issueSectionEl.getAttribute('data-section-issue-title') || 'Section issues';
        const reason = issueSectionEl.getAttribute('data-section-issue-reason') || '';
        const sev = issueSectionEl.getAttribute('data-section-issue-severity');
        const headingTarget =
          (issueSectionEl.querySelector('[data-ghost-role="true"], h1, h2, h3, .rb-sh') as HTMLElement | null) ||
          issueSectionEl;
        const left = Math.max(12, Math.min(window.innerWidth - 306, e.clientX - 240));
        const top = Math.max(68, Math.min(window.innerHeight - 220, sRect.top + 26));
        setHoverIssue({
          element: headingTarget,
          kind: sev === 'critical' ? 'weak' : 'metric',
          title,
          reason,
          pos: { top, left },
        });
        return;
      }
    }

    // Prevent links (<a href=...>) inside the resume from navigating away while editing on canvas
    const anchor = rawTarget.closest('a');
    if (anchor) {
      e.preventDefault();
    }

    // If user clicked the already-active contentEditable node, keep caret placement smooth
    if (
      activeElRef.current &&
      (activeElRef.current === rawTarget || activeElRef.current.contains(rawTarget))
    ) {
      return;
    }

    cleanupInlineElement(true);
    setAiOpen(false);

    // If the user clicked inside a <RichText> container (.rich-text-content),
    // try matching the whole rich-text block first, and if that doesn't match,
    // also try the specific clicked <p> / <li> child.
    const getPreferredCustomId = (el: Element | null): string | undefined => {
      const wrap = el?.closest('[data-ghost-section="customSections"]');
      if (!wrap) return undefined;
      const attrId = wrap.getAttribute('data-custom-section-id');
      if (attrId) return attrId;
      const titleText = wrap.querySelector('[data-ghost-section-title="true"]')?.textContent?.trim();
      if (!titleText) return undefined;
      const norm = titleText.toLowerCase().replace(/\s+/g, ' ');
      const found = resumeRef.current.customSections?.find(
        (cs) => (cs.title || '').trim().toLowerCase().replace(/\s+/g, ' ') === norm
      );
      return found?.id;
    };

    const richTextRoot = rawTarget.closest('.rich-text-content') as HTMLElement | null;
    const clickedBlock = rawTarget.closest('li, p') as HTMLElement | null;
    const anchorHref = anchor?.getAttribute('href') || undefined;
    const preferredSection =
      rawTarget.closest('[data-ghost-section]')?.getAttribute('data-ghost-section') || undefined;
    const preferredCustomId = getPreferredCustomId(rawTarget);

    let cursor: HTMLElement | null = richTextRoot && docEl.contains(richTextRoot) ? richTextRoot : rawTarget;
    let matched: CanvasEditTarget | null = null;

    if (richTextRoot && docEl.contains(richTextRoot)) {
      matched = matchCanvasTarget(
        richTextRoot.textContent || '',
        displayResume,
        anchorHref,
        preferredSection,
        preferredCustomId
      );
      if (matched) {
        cursor = richTextRoot;
      } else if (clickedBlock && richTextRoot.contains(clickedBlock)) {
        matched = matchCanvasTarget(
          clickedBlock.textContent || '',
          displayResume,
          anchorHref,
          preferredSection,
          preferredCustomId
        );
        if (matched) cursor = clickedBlock;
      }
    }

    // Find best matching leaf/text element up to 6 levels
    if (!matched) {
      cursor = rawTarget;
      for (let depth = 0; depth < 6 && cursor && cursor !== docEl; depth++) {
        const txt = cursor.textContent || '';
        matched = matchCanvasTarget(txt, displayResume, anchorHref, preferredSection, preferredCustomId);
        if (matched) break;
        cursor = cursor.parentElement;
      }
    }

      // If user clicked whitespace/padding inside an entry block or header block, activate its first editable field
      const fallbackItem = (rawTarget.closest('[data-ghost-item]') || rawTarget.closest('[data-ghost-header="true"]')) as HTMLElement | null;
      if (!matched && fallbackItem && docEl.contains(fallbackItem)) {
        const leaves = Array.from(
          fallbackItem.querySelectorAll('h1, h2, h3, h4, p, li, span, a, td, th')
        ) as HTMLElement[];
        for (const leaf of leaves) {
          const t = (leaf.textContent || '').trim();
          if (!t) continue;
          const m = matchCanvasTarget(t, displayResume, undefined, preferredSection, preferredCustomId);
          if (m) {
            e.stopPropagation();
            setActiveSectionBlock(null);
            activateInlineElement(leaf, m, false);
            return;
          }
        }
      }

      if (matched && cursor) {
      e.stopPropagation();
      setActiveSectionBlock(null);
      const coords = { x: e.clientX, y: e.clientY };
      activateInlineElement(cursor, matched, false, coords);

      // If committing the previous field triggered a ResumeRenderer re-render that replaced
      // the newly clicked DOM node, seamlessly re-activate the matched target on the new node
      // and preserve any unsaved draft text.
      requestAnimationFrame(() => {
        if (
          activeTargetRef.current?.id === matched.id &&
          activeElRef.current &&
          !activeElRef.current.isConnected
        ) {
          const rootEl = containerRef.current?.querySelector('#a4-resume-document');
          if (!rootEl) return;
          const latestDisplay = applyCanvasPlaceholders(resumeRef.current);
          const nodes = Array.from(
            rootEl.querySelectorAll('h1, h2, h3, h4, p, li, span, div, a, td, th')
          ) as HTMLElement[];
          const replacement = nodes.find((n) => {
            const prefSec = n.closest('[data-ghost-section]')?.getAttribute('data-ghost-section') || undefined;
            const prefCid = getPreferredCustomId(n);
            const m = matchCanvasTarget(n.textContent || '', latestDisplay, undefined, prefSec, prefCid);
            return m?.id === matched.id;
          });
          if (replacement) {
            const savedDraft =
              draftValueRef.current?.id === matched.id ? draftValueRef.current : null;
            activateInlineElement(replacement, matched, false, coords);
            if (savedDraft && savedDraft.text) {
              replacement.textContent = savedDraft.text;
              replacement.removeAttribute('data-canvas-empty');
            }
          }
        }
      });
      return;
    }

  // Check if user clicked a section heading -> open Section Block Controls right on canvas
  let headingCursor: HTMLElement | null = rawTarget;
  for (let depth = 0; depth < 3 && headingCursor && headingCursor !== docEl; depth++) {
    const headingMatch = matchSectionHeading(headingCursor.textContent || '');
    if (headingMatch) {
      e.stopPropagation();
      clearSectionAndContainerHighlights();
      const sectionWrap = (headingCursor.closest('[data-ghost-section]') ||
        headingCursor.closest('section') ||
        headingCursor.parentElement) as HTMLElement | null;
      if (sectionWrap && sectionWrap !== docEl) {
        sectionWrap.setAttribute('data-canvas-active-section', 'true');
        activeSectionElRef.current = sectionWrap;
      }
      headingCursor.setAttribute('data-canvas-active-heading', 'true');
      activeHeadingElRef.current = headingCursor;

      setHoverIssue(null);
      setActiveTarget(null);
      setActiveSectionBlock(
        buildSectionBlockState(sectionWrap || headingCursor, headingMatch, rawTarget)
      );
      return;
    }
    headingCursor = headingCursor.parentElement;
  }
  };

  // Show minimal hover popup on highlighted issues only (do NOT activate whole section on hover)
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || activeTarget) {
      if (hoverIssue) setHoverIssue(null);
      return;
    }

    const raw = e.target as HTMLElement | null;
    if (!raw) return;

    if (!highlightsOn) {
      if (hoverIssue) setHoverIssue(null);
      return;
    }

    // Keep open if moving over the hover popup itself
    if (hoverPopupRef.current?.contains(raw)) {
      if (hoverHideTimerRef.current) clearTimeout(hoverHideTimerRef.current);
      return;
    }

    const hlEl = raw.closest('[data-hl-kind]') as HTMLElement | null;
    if (!hlEl) {
      if (hoverIssue && !hoverHideTimerRef.current) {
        hoverHideTimerRef.current = setTimeout(() => {
          setHoverIssue(null);
          hoverHideTimerRef.current = null;
        }, 140);
      }
      return;
    }

    if (hoverHideTimerRef.current) {
      clearTimeout(hoverHideTimerRef.current);
      hoverHideTimerRef.current = null;
    }

    if (hoverIssue?.element === hlEl) return;

    const kind = (hlEl.getAttribute('data-hl-kind') as 'weak' | 'metric' | 'empty') || 'weak';
    // Placeholders are already muted italic; skip popup so it never overlaps section pills
    if (kind === 'empty') {
      setHoverIssue(null);
      return;
    }
    const title = hlEl.getAttribute('data-hl-title') || 'Suggestion';
    const reason = hlEl.getAttribute('data-hl-reason') || '';
    const quickFix = hlEl.getAttribute('data-hl-fix') || undefined;

    setHoverIssue({
      kind,
      title,
      reason,
      quickFix,
      element: hlEl,
      pos: positionHoverPopup(hlEl.getBoundingClientRect()),
    });
  };

  const handleCanvasMouseLeave = () => {
    if (hoverHideTimerRef.current) clearTimeout(hoverHideTimerRef.current);
    hoverHideTimerRef.current = setTimeout(() => {
      setHoverIssue(null);
      hoverHideTimerRef.current = null;
    }, 150);

    if (sectionHideTimerRef.current) clearTimeout(sectionHideTimerRef.current);
    sectionHideTimerRef.current = setTimeout(() => {
      setActiveSectionBlock(null);
      sectionHideTimerRef.current = null;
    }, 180);
  };

  const handleHoverQuickSuggest = () => {
    if (!hoverIssue) return;
    const el = hoverIssue.element;
    const latestDisplay = applyCanvasPlaceholders(resumeRef.current);

    let matched = matchCanvasTarget(el.textContent || '', latestDisplay);
    let targetEl: HTMLElement = el;

    // If the issue card was opened from a section heading/pill, target the first AI-editable field inside that section
    if (!matched) {
      const sectionRoot =
        (el.closest('[data-ghost-section], [data-ghost-header="true"]') as HTMLElement | null) || el;
      const candidates = Array.from(
        sectionRoot.querySelectorAll('li, p, [data-ghost-role="true"], h1, span, div')
      ) as HTMLElement[];

      let fallbackMatch: { el: HTMLElement; target: CanvasEditTarget } | null = null;
      for (const node of candidates) {
        if (node.querySelector('h2, h3, .rb-sh')) continue;
        const txt = (node.textContent || '').trim();
        if (!txt) continue;
        const m = matchCanvasTarget(txt, latestDisplay);
        if (!m) continue;
        if (m.aiContext || m.isHighlightBullet || m.isSummary) {
          targetEl = node;
          matched = m;
          break;
        }
        if (!fallbackMatch) {
          fallbackMatch = { el: node, target: m };
        }
      }
      if (!matched && fallbackMatch) {
        targetEl = fallbackMatch.el;
        matched = fallbackMatch.target;
      }
    }

    setHoverIssue(null);
    if (matched) {
      activateInlineElement(targetEl, matched, true);
    }
  };

  const handleHoverQuickFix = () => {
    if (!hoverIssue?.quickFix) return;
    const el = hoverIssue.element;
    const matched = matchCanvasTarget(el.textContent || '', resumeRef.current);
    if (matched) {
      onChange(matched.applyValue(resumeRef.current, hoverIssue.quickFix));
      setHoverIssue(null);
    }
  };

  const handleApplyAiSuggestion = (suggestion: string) => {
    const target = activeTargetRef.current;
    if (!target) return;

    if (activeElRef.current) {
      activeElRef.current.textContent = suggestion;
    }
    onChange(target.applyValue(resumeRef.current, suggestion));
    cleanupInlineElement(false);
    setActiveTarget(null);
    setAiOpen(false);
  };

  const DEFAULT_CANVAS_ORDER: ResumeSectionId[] = [
    'summary',
    'experience',
    'education',
    'projects',
    'skills',
    'certifications',
    'internships',
    'languages',
    'awards',
    'achievements',
    'volunteer',
    'leadership',
    'courses',
    'publications',
    'research',
    'declaration',
  ];

  const unhideSection = (
    sectionId: ResumeSectionId,
    afterSectionId?: ResumeSectionId
  ): Partial<ResumeData> => {
    const patch: Partial<ResumeData> = {};
    const currentHidden = resume.hiddenSections || [];
    if (currentHidden.includes(sectionId)) {
      patch.hiddenSections = currentHidden.filter((s) => s !== sectionId);
    }

    const layout = getTemplateLayout(resume.templateId);
    const defaults = getDefaultSectionOrder(resume.templateId, false, resume.experienceLevel);
    const currentOrder = resume.sectionOrder || {};

    const insertAfter = (list: ResumeSectionId[]): ResumeSectionId[] => {
      const filtered = list.filter((id) => id !== sectionId);
      if (afterSectionId) {
        const idx = filtered.indexOf(afterSectionId);
        if (idx !== -1) {
          filtered.splice(idx + 1, 0, sectionId);
          return filtered;
        }
      }
      return [...filtered, sectionId];
    };

    if (layout === 'double') {
      const mainCol = currentOrder.mainColumn?.length
        ? currentOrder.mainColumn
        : defaults.mainColumn || [];
      const sideCol = currentOrder.sidebarColumn?.length
        ? currentOrder.sidebarColumn
        : defaults.sidebarColumn || [];

      if (afterSectionId && sideCol.includes(afterSectionId)) {
        patch.sectionOrder = {
          ...currentOrder,
          mainColumn: mainCol.filter((id) => id !== sectionId),
          sidebarColumn: insertAfter(sideCol),
        };
      } else if (afterSectionId || (!mainCol.includes(sectionId) && !sideCol.includes(sectionId))) {
        patch.sectionOrder = {
          ...currentOrder,
          mainColumn: insertAfter(mainCol),
          sidebarColumn: sideCol.filter((id) => id !== sectionId),
        };
      }
    } else {
      const singleCol = currentOrder.singleColumn?.length
        ? currentOrder.singleColumn
        : defaults.singleColumn || DEFAULT_CANVAS_ORDER;
      if (afterSectionId || !singleCol.includes(sectionId)) {
        patch.sectionOrder = {
          ...currentOrder,
          singleColumn: insertAfter(singleCol),
        };
      }
    }

    return patch;
  };

  const moveSectionBlock = (sectionId: ResumeSectionId, direction: 'up' | 'down') => {
    const defaultOrder: ResumeSectionId[] = [
      'summary',
      'experience',
      'education',
      'projects',
      'skills',
      'certifications',
      'internships',
      'languages',
      'awards',
      'achievements',
      'volunteer',
      'leadership',
      'courses',
      'publications',
      'research',
      'declaration',
    ];

    const swapInList = (list: ResumeSectionId[]): ResumeSectionId[] | null => {
      const idx = list.indexOf(sectionId);
      if (idx === -1) return null;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= list.length) return list;
      const copy = [...list];
      [copy[idx], copy[targetIdx]] = [copy[targetIdx], copy[idx]];
      return copy;
    };

    const currentOrder = resume.sectionOrder || {};
    if (currentOrder.mainColumn?.includes(sectionId)) {
      const updated = swapInList(currentOrder.mainColumn);
      if (updated) {
        onChange({ sectionOrder: { ...currentOrder, mainColumn: updated } });
      }
      return;
    }
    if (currentOrder.sidebarColumn?.includes(sectionId)) {
      const updated = swapInList(currentOrder.sidebarColumn);
      if (updated) {
        onChange({ sectionOrder: { ...currentOrder, sidebarColumn: updated } });
      }
      return;
    }

    const baseList = currentOrder.singleColumn?.length ? currentOrder.singleColumn : defaultOrder;
    const updated = swapInList(baseList);
    if (updated) {
      onChange({ sectionOrder: { ...currentOrder, singleColumn: updated } });
    }
  };

  const hideSectionBlock = (sectionId: ResumeSectionId) => {
    const currentHidden = resume.hiddenSections || [];
    if (!currentHidden.includes(sectionId)) {
      onChange({ hiddenSections: [...currentHidden, sectionId] });
    }
    setActiveSectionBlock(null);
  };

  const addItemForSectionId = (sectionId: ResumeSectionId) => {
    const map: Partial<Record<ResumeSectionId, Parameters<typeof handleAddQuickItem>[0]>> = {
      experience: 'experience',
      education: 'education',
      projects: 'project',
      skills: 'skill',
      certifications: 'certification',
      internships: 'internship',
      languages: 'language',
    };
    const kind = map[sectionId];
    if (kind) {
      handleAddQuickItem(kind);
      setActiveSectionBlock(null);
      showToast('Entry added');
      return;
    }
    const cur = resumeRef.current;
    if (sectionId === 'summary') {
      const summaryVal = cur.personalInfo.summary || 'Results-driven professional with experience delivering measurable outcomes.';
      onChange({
        ...unhideSection('summary'),
        personalInfo: { ...cur.personalInfo, summary: summaryVal },
      });
      setActiveSectionBlock(null);
      showToast('Summary added');
      return;
    }
    const patch = buildDefaultSectionItemPatch(sectionId, cur);
    if (Object.keys(patch).length > 0) {
      onChange({
        ...unhideSection(sectionId),
        ...patch,
      });
      setActiveSectionBlock(null);
      showToast('Entry added');
      return;
    }
    const match = activeSectionBlock?.match;
    setActiveSectionBlock(null);
    if (match) onSwitchToSplit(match.step);
  };

  const handleAddQuickItem = (
    kind: QuickSectionKind,
    afterSectionId?: ResumeSectionId
  ) => {
    const id = `item-${Date.now()}`;

    if (kind === 'experience') {
      onChange({
        ...unhideSection('experience', afterSectionId),
        experience: [
          ...(resume.experience || []),
          {
            id,
            role: 'Role Title',
            company: 'Company Name',
            location: 'City, Country',
            startDate: 'Jan 2024',
            endDate: 'Present',
            current: true,
            highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
          },
        ],
      });
    } else if (kind === 'education') {
      onChange({
        ...unhideSection('education', afterSectionId),
        education: [
          ...(resume.education || []),
          {
            id,
            degree: 'Bachelor of Science in Computer Science',
            school: 'University Name',
            location: 'City',
            graduationDate: '2024',
            highlights: ['Relevant coursework, honors, or GPA highlights.'],
          },
        ],
      });
    } else if (kind === 'project') {
      onChange({
        ...unhideSection('projects', afterSectionId),
        projects: [
          ...(resume.projects || []),
          {
            id,
            title: 'New Project Title',
            technologies: ['TypeScript', 'React'],
            highlights: ['Built and shipped an end-to-end feature improving user workflows.'],
          },
        ],
      });
    } else if (kind === 'skill') {
      const existingSkills = resume.skills || [];
      const isGrouped =
        resume.skillsConfig?.enableGrouping !== undefined
          ? resume.skillsConfig.enableGrouping
          : getTemplateDefaultSkillsGrouping(resume.templateId);

      if (!isGrouped && existingSkills.length > 0) {
        const copy = [...existingSkills];
        const totalItems = copy.reduce((acc, c) => acc + (c.items?.length || 0), 0);
        copy[0] = {
          ...copy[0],
          items: [...(copy[0].items || []), `Skill ${totalItems + 1}`],
        };
        onChange({
          ...unhideSection('skills', afterSectionId),
          skills: copy,
        });
      } else {
        onChange({
          ...unhideSection('skills', afterSectionId),
          skills: [
            ...existingSkills,
            {
              id,
              category: existingSkills.length === 0 ? 'Core Skills' : 'Additional Skills',
              items:
                existingSkills.length === 0
                  ? !isGrouped
                    ? ['Skill 1', 'Skill 2', 'Skill 3', 'Skill 4']
                    : ['Skill 1', 'Skill 2', 'Skill 3']
                  : ['New Skill'],
              enabled: true,
            },
          ],
        });
      }
    } else if (kind === 'certification') {
      onChange({
        ...unhideSection('certifications', afterSectionId),
        certifications: [
          ...(resume.certifications || []),
          {
            id,
            name: 'Certification Name',
            issuer: 'Issuing Organization',
            date: '2025',
          },
        ],
      });
    } else if (kind === 'internship') {
      onChange({
        ...unhideSection('internships', afterSectionId),
        internships: [
          ...(resume.internships || []),
          {
            id,
            role: 'Intern Role',
            company: 'Internship Company',
            location: 'City',
            startDate: 'May 2024',
            endDate: 'Aug 2024',
            highlights: ['Supported engineering/product delivery and documented outcomes.'],
          },
        ],
      });
    } else if (kind === 'language') {
      onChange({
        ...unhideSection('languages', afterSectionId),
        languages: [
          ...(resume.languages || []),
          {
            id,
            language: 'English',
            proficiency: 'Fluent / Native',
          },
        ],
      });
    }
  };

  const handleAddCustomBlock = (
    type: CustomSectionType,
    defaultTitle: string,
    afterSectionId?: ResumeSectionId
  ) => {
    const id = `custom-${Date.now()}`;
    const itemId = `citem-${Date.now()}`;

    const starterMap: Record<string, { content?: string; items: CustomSectionItem[] }> = {
      custom_timeline: {
        items: [
          {
            id: itemId,
            title: 'Role Title',
            subtitle: 'Organization Name',
            location: 'City, Country',
            date: 'Jan 2024 – Present',
            highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
          },
        ],
      },
      custom_showcase: {
        items: [
          {
            id: itemId,
            title: 'Featured Project',
            subtitle: 'Lead Builder',
            link: 'https://github.com/username/project',
            items: ['TypeScript', 'React', 'Node.js'],
            highlights: ['Built and shipped an end-to-end feature improving user workflows.'],
          },
        ],
      },
      custom_academic: {
        items: [
          {
            id: itemId,
            title: 'Bachelor of Science in Computer Science',
            subtitle: 'University Name',
            location: 'City',
            date: '2024',
            score: '3.9 / 4.0',
            description: 'Relevant coursework, honors, or GPA highlights.',
          },
        ],
      },
      custom_awards: {
        items: [
          {
            id: itemId,
            title: 'Certification / Award Title',
            issuer: 'Issuing Organization',
            date: '2025',
            description: 'Recognized for excellence and measurable contribution.',
          },
        ],
      },
      custom_publication: {
        items: [
          {
            id: itemId,
            title: 'Research Paper / Article Title',
            issuer: 'Journal or Conference',
            date: '2025',
            link: 'https://doi.org/10.0000/example',
            description: 'Brief abstract or summary of findings.',
          },
        ],
      },
      custom_tags: {
        items: [
          {
            id: itemId,
            title: 'Core Competencies',
            items: ['Tag 1', 'Tag 2', 'Tag 3'],
          },
        ],
      },
      custom_levels: {
        items: [
          {
            id: itemId,
            title: 'TypeScript',
            level: 'Expert',
          },
        ],
      },
      custom_metrics: {
        items: [
          {
            id: itemId,
            title: 'Revenue / Efficiency Impact',
            score: '+35%',
            description: 'Context behind this key metric.',
          },
        ],
      },
      custom_statement: {
        content: 'Add summary or achievement details here.',
        items: [],
      },
      custom_contacts: {
        items: [
          {
            id: itemId,
            title: 'Reference Name',
            subtitle: 'Role at Company',
            email: 'reference@company.com',
            phone: '+1 (555) 010-9999',
          },
        ],
      },
    };

    const starter = starterMap[type] || { items: [{ id: itemId, title: 'New Item' }] };
    onChange({
      ...unhideSection('customSections', afterSectionId),
      customSections: [
        ...(resume.customSections || []),
        {
          id,
          title: defaultTitle,
          type,
          ...(starter.content ? { content: starter.content } : {}),
          items: starter.items,
        },
      ],
    });
  };

  return (
    <div ref={containerRef} className="flex-1 w-full h-full flex flex-col overflow-hidden relative">
      {/* Canvas Mode Inline Editing & Highlights Styles */}
      {enabled && (
        <style>{`
          #a4-resume-document,
          #a4-resume-document * {
            user-select: text !important;
            -webkit-user-select: text !important;
          }
          #a4-resume-document h1,
          #a4-resume-document h2,
          #a4-resume-document h3,
          #a4-resume-document h4,
          #a4-resume-document p,
          #a4-resume-document li,
          #a4-resume-document span,
          #a4-resume-document a,
          #a4-resume-document td,
          #a4-resume-document th {
            cursor: text;
          }
          #a4-resume-document .rb-dt {
            cursor: pointer !important;
          }
          #a4-resume-document [data-ghost-item]:hover:not([data-canvas-active-item="true"]),
          #a4-resume-document [data-ghost-header="true"]:hover:not([data-canvas-active-section="true"]) {
            outline: 1px solid rgba(16, 185, 129, 0.55);
            outline-offset: 5px;
            border-radius: 6px;
          }
          [data-canvas-inline-editing="true"] {
            outline: none !important;
            box-shadow: none !important;
            background-color: transparent !important;
            caret-color: #10b981;
            border-radius: 3px;
            cursor: text !important;
          }
          [data-canvas-inline-editing="true"][data-canvas-empty="true"] {
            min-height: 1em;
          }
          span[data-canvas-inline-editing="true"][data-canvas-empty="true"] {
            display: inline-block;
            min-width: 2px;
            vertical-align: baseline;
          }
          [data-canvas-inline-editing="true"][data-canvas-empty="true"]::before {
            content: attr(data-placeholder);
            opacity: 0.45;
            font-style: italic;
            pointer-events: none;
          }
          [data-canvas-placeholder="true"] {
            opacity: 0.45 !important;
            font-style: italic;
          }
          [data-canvas-active-item="true"] {
            background-color: rgba(16, 185, 129, 0.04) !important;
            outline: 1px solid #10b981 !important;
            outline-offset: 5px;
            box-shadow: 0 4px 16px rgba(15, 34, 25, 0.06) !important;
            border-radius: 6px;
            position: relative;
            z-index: 5;
          }
          [data-canvas-active-container="true"] {
            outline: none !important;
          }
          [data-canvas-active-section="true"] {
            background-color: rgba(16, 185, 129, 0.035) !important;
            outline: 1px solid #10b981 !important;
            outline-offset: 5px;
            border-radius: 6px;
          }
          [data-canvas-active-heading="true"] {
            background-color: rgba(20, 128, 90, 0.08) !important;
            border-radius: 4px;
          }
          ::highlight(canvas-spelling) {
            text-decoration: underline wavy #ef4444;
            text-decoration-thickness: 1.5px;
            background-color: rgba(239, 68, 68, 0.12);
          }
          ::highlight(canvas-weak) {
            text-decoration: underline wavy #f59e0b;
            text-decoration-thickness: 1.5px;
            background-color: rgba(245, 158, 11, 0.14);
          }
          .canvas-hl-inline-only {
            cursor: text;
          }
          .canvas-hl-weak {
            text-decoration: underline wavy #f59e0b;
            text-underline-offset: 3px;
            text-decoration-thickness: 1.5px;
          }
          .canvas-hl-metric {
            text-decoration: underline dotted rgba(99, 102, 241, 0.65);
            text-underline-offset: 3px;
            text-decoration-thickness: 1.5px;
          }
          .canvas-hl-empty {
            text-decoration: underline dotted rgba(100, 116, 139, 0.45);
            text-underline-offset: 3px;
          }
          .a4-page-sheet {
            overflow: visible !important;
          }
          [data-section-issue-label] {
            position: relative !important;
          }
          [data-section-issue-label]::after {
            content: attr(data-section-issue-label);
            position: absolute;
            top: 0;
            left: calc(100% + 58px);
            font: 700 10px/1 ui-sans-serif, system-ui, sans-serif;
            letter-spacing: 0.01em;
            padding: 4px 8px;
            border-radius: 9999px;
            pointer-events: auto;
            cursor: pointer;
            white-space: nowrap;
            box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
            transition: transform 120ms ease, box-shadow 120ms ease;
            z-index: 5;
          }
          [data-section-issue-label]:hover::after {
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.14);
          }
          [data-section-issue-severity="critical"]::after {
            background: #fff1f2;
            color: #be123c;
            border: 1px solid rgba(225, 29, 72, 0.4);
          }
          [data-section-issue-severity="recommended"]::after {
            background: #fffbeb;
            color: #b45309;
            border: 1px solid rgba(245, 158, 11, 0.45);
          }
        `}</style>
      )}

      {/* Live Coach & Canvas Toolbar (Desktop Canvas mode only) */}
      {enabled && (
        <div className="relative hidden lg:flex shrink-0 bg-card/95 backdrop-blur-md border-b border-border px-4 py-2 items-center justify-between gap-3 z-20">
          {/* Left: Live ATS Issues Strip (cycles ALL issues, critical first) */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {currentIssue ? (
              <>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-xs shrink-0 border ${
                    criticalIssueCount > 0
                      ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-300/80'
                      : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300/80'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>
                    {coachIssues.length} {coachIssues.length === 1 ? 'Issue' : 'Issues'}
                    {criticalIssueCount > 0 ? ` (${criticalIssueCount} Critical)` : ''}
                  </span>
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide shrink-0 ${
                    currentIssue.severity === 'critical'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {currentIssue.severity}
                </span>
                <span className="text-xs text-foreground/90 font-medium truncate">
                  <strong className="font-semibold text-foreground">{currentIssue.title}:</strong>{' '}
                  {currentIssue.fixHint || currentIssue.description}
                </span>
                {coachIssues.length > 1 && (
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                      {(tipIndex % coachIssues.length) + 1}/{coachIssues.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTipIndex((i) => i + 1)}
                      className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0 cursor-pointer"
                      title="Next issue"
                      aria-label="Next issue"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary text-[#14805a] dark:text-[#5ad1a2] font-semibold text-xs shrink-0 border border-[#14805a]/20">
                  <Sparkles className="w-3 h-3" />
                  <span>All Clear</span>
                </span>
                <span className="text-xs text-foreground/90 font-medium truncate">
                  Your resume passed every check. Click any text on the page to edit it directly.
                </span>
              </>
            )}
            <button
              type="button"
              onClick={onOpenCheck}
              className="px-2.5 py-1 rounded-full bg-[#14805a] hover:bg-[#0c5c40] text-white text-[11px] font-semibold transition-colors shrink-0 cursor-pointer"
            >
              Review
            </button>
          </div>

          {/* Right: Highlights toggle, + Add Section */}
          <div className="flex items-center gap-2 shrink-0 pl-3 border-l border-border/70">
            <button
              type="button"
              onClick={() => setHighlightsOn((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                highlightsOn
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300/70 shadow-2xs'
                  : 'bg-muted/70 text-muted-foreground border-border hover:text-foreground hover:bg-muted'
              }`}
              title="Highlight weak phrases, missing metrics, and blank placeholders"
            >
              <Highlighter className="w-3.5 h-3.5" />
              <span>Highlights: {highlightsOn ? 'On' : 'Off'}</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  highlightsOn ? 'bg-amber-500' : 'bg-muted-foreground/40'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveSectionBlock(null);
                setAddSectionModal({ open: true });
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background hover:bg-secondary text-foreground text-xs font-semibold border border-border shadow-2xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#14805a]" />
              <span>Add Section</span>
            </button>
          </div>
        </div>
      )}

      {/* Single Shared Viewer Slot */}
      <div
        onClickCapture={enabled ? handleCanvasClick : undefined}
        onMouseMove={enabled ? handleCanvasMouseMove : undefined}
        onMouseLeave={enabled ? handleCanvasMouseLeave : undefined}
        className={
          enabled
            ? 'flex-1 w-full h-full overflow-hidden flex items-stretch [&_#a4-resume-document_p]:cursor-text [&_#a4-resume-document_li]:cursor-text [&_#a4-resume-document_h1]:cursor-text [&_#a4-resume-document_h2]:cursor-text [&_#a4-resume-document_h3]:cursor-text [&_#a4-resume-document_span]:cursor-text [&_#a4-resume-document_p:hover]:bg-[#14805a]/[0.05] [&_#a4-resume-document_li:hover]:bg-[#14805a]/[0.05] [&_#a4-resume-document_h1:hover]:bg-[#14805a]/[0.05] [&_#a4-resume-document_h2:hover]:bg-[#14805a]/[0.05] [&_#a4-resume-document_h3:hover]:bg-[#14805a]/[0.05]'
            : 'flex-1 w-full h-full overflow-hidden flex items-stretch'
        }
      >
        {children}
      </div>

      {/* Minimal Hover Issue Popup (on hover over highlighted issues) */}
      {enabled && hoverIssue && !activeTarget && (
        <CanvasHoverIssueCard
          issue={{
            kind: hoverIssue.kind,
            title: hoverIssue.title,
            reason: hoverIssue.reason,
            pos: hoverIssue.pos,
            quickFix: hoverIssue.quickFix
              ? { label: 'Fix', replacement: hoverIssue.quickFix }
              : undefined,
          }}
          popupRef={hoverPopupRef}
          onMouseEnter={() => {
            if (hoverHideTimerRef.current) {
              clearTimeout(hoverHideTimerRef.current);
              hoverHideTimerRef.current = null;
            }
          }}
          onMouseLeave={handleCanvasMouseLeave}
          onQuickFix={handleHoverQuickFix}
          onQuickSuggest={handleHoverQuickSuggest}
          onClose={() => setHoverIssue(null)}
        />
      )}

      {/* Floating Section Block Controls (when hovering or clicking any section on canvas) */}
      {enabled && activeSectionBlock && !activeTarget && (
        <CanvasSectionToolbar
          match={activeSectionBlock.match}
          pos={activeSectionBlock.pos}
          linePos={activeSectionBlock.linePos}
          isLastBlock={activeSectionBlock.isLastBlock}
          canAddBlock={activeSectionBlock.canAddBlock}
          canMoveUp={activeSectionBlock.canMoveUp}
          canMoveDown={activeSectionBlock.canMoveDown}
          hideSectionPill={hoveringDivider}
          sectionBarRef={sectionBarRef}
          sectionLineRef={sectionLineRef}
          onMouseEnter={() => {
            if (sectionHideTimerRef.current) {
              clearTimeout(sectionHideTimerRef.current);
              sectionHideTimerRef.current = null;
            }
          }}
          onMouseLeave={handleCanvasMouseLeave}
          onLineMouseEnter={() => {
            if (sectionHideTimerRef.current) {
              clearTimeout(sectionHideTimerRef.current);
              sectionHideTimerRef.current = null;
            }
            clearSectionAndContainerHighlights();
            setHoveringDivider(true);
          }}
          onLineMouseLeave={() => {
            setHoveringDivider(false);
            handleCanvasMouseLeave();
          }}
          onAddItem={addItemForSectionId}
          onMoveSection={moveSectionBlock}
          onHideSection={hideSectionBlock}
          onOpenAddSectionAfter={(afterSectionId, afterSectionLabel) => {
            setActiveSectionBlock(null);
            setAddSectionModal({ open: true, afterSectionId, afterSectionLabel });
          }}
        />
      )}

      {/* Select Section Popup Modal (opened from after-section "+" line) */}
      <CanvasAddSectionModal
        open={addSectionModal.open}
        resume={resume}
        afterSectionLabel={addSectionModal.afterSectionLabel}
        onClose={() => setAddSectionModal({ open: false })}
        onToggleSection={(sectionId, currentlyActive, kind) => {
          if (currentlyActive) {
            hideSectionBlock(sectionId);
            return;
          }
          if (sectionId === 'summary') {
            const summaryVal =
              resume.personalInfo.summary ||
              'Results-driven professional with experience delivering measurable outcomes.';
            onChange({
              ...unhideSection('summary', addSectionModal.afterSectionId),
              personalInfo: { ...resume.personalInfo, summary: summaryVal },
            });
            return;
          }
          const existing = resume[sectionId as keyof ResumeData];
          if (Array.isArray(existing) && existing.length > 0) {
            onChange(unhideSection(sectionId, addSectionModal.afterSectionId));
            return;
          }
          if (kind) {
            handleAddQuickItem(kind, addSectionModal.afterSectionId);
            return;
          }
          const patch = buildDefaultSectionItemPatch(sectionId, resume);
          if (Object.keys(patch).length > 0) {
            onChange({
              ...unhideSection(sectionId, addSectionModal.afterSectionId),
              ...patch,
            });
          }
        }}
        onSelectCustomBlock={(type, label) => {
          handleAddCustomBlock(type, label, addSectionModal.afterSectionId);
          setAddSectionModal({ open: false });
        }}
      />

      {/* Floating Contextual Action Bar & AI Suggestions for Active Inline Element */}
      {enabled && activeTarget && (
        <CanvasInlineToolbar
          activeTarget={activeTarget}
          onUpdateDate={(patch, closeAfter, nextDisplayText) => {
            if (activeElRef.current && nextDisplayText !== undefined) {
              activeElRef.current.textContent = nextDisplayText;
              activeElRef.current.removeAttribute('data-canvas-empty');
            }
            draftValueRef.current = null;
            onChange(patch);
            showToast('Date updated');
            if (closeAfter) {
              cleanupInlineElement(false);
              setActiveTarget(null);
              setAiOpen(false);
            }
          }}
          onToggleList={(listType) => {
            const el = activeElRef.current;
            const target = activeTargetRef.current;
            if (!el || !target) return;
            const outerList = el.closest('ul, ol');
            const isInsideInnerEditable = Boolean(outerList && el.contains(outerList));
            if (!outerList || isInsideInnerEditable) {
              document.execCommand(listType === 'ul' ? 'insertUnorderedList' : 'insertOrderedList');
              if (!el.querySelector('ul, ol, p') && (el.textContent || '').trim()) {
                const plain = (el.textContent || '').replace(/\s+/g, ' ').trim();
                const cleaned = sanitizeRichHtml(el.innerHTML, plain)
                  .replace(/<\/?(?:ul|ol|li|p)\b[^>]*>/gi, '')
                  .trim();
                const nextHtml = `<p>${cleaned || plain}</p>`;
                cleanupInlineElement(false);
                onChange(target.applyValue(resumeRef.current, nextHtml));
                setActiveTarget(null);
                setAiOpen(false);
              }
              return;
            }
            const plain = (el.textContent || '').replace(/\s+/g, ' ').trim();
            const cleaned = sanitizeRichHtml(el.innerHTML, plain)
              .replace(/<\/?(?:ul|ol|li|p)\b[^>]*>/gi, '')
              .trim();
            const inner = cleaned || plain;
            const currentTag = outerList.tagName.toLowerCase();
            const nextHtml =
              currentTag === listType
                ? `<p>${inner}</p>`
                : `<${listType}><li>${inner}</li></${listType}>`;
            cleanupInlineElement(false);
            onChange(target.applyValue(resumeRef.current, nextHtml));
            setActiveTarget(null);
            setAiOpen(false);
          }}
          pos={toolbarPos}
          toolbarRef={toolbarRef}
          activeElRef={activeElRef}
          resume={resumeRef.current}
          aiOpen={aiOpen}
          aiLoading={aiLoading}
          aiTone={aiTone}
          aiSuggestions={aiSuggestions}
          aiProvider={aiProvider}
          onCloseAi={() => setAiOpen(false)}
          onFetchAi={handleFetchAiSuggestions}
          onApplyAi={handleApplyAiSuggestion}
          onCommitAndClose={() => {
            cleanupInlineElement(true);
            setActiveTarget(null);
            setAiOpen(false);
          }}
          onAddBullet={() => {
            cleanupInlineElement(true);
            onChange(activeTarget.onAddBullet!(resumeRef.current));
            setActiveTarget(null);
            setAiOpen(false);
          }}
          onAddEntry={(() => {
            const targetId = activeTarget.id;
            // Custom sections ALWAYS add directly to their own customSections[idx] (never guess by title keywords!)
            const customMatch = targetId.match(/^custom-(\d+)-/);
            if (customMatch) {
              const csIdx = parseInt(customMatch[1], 10);
              const cs = resumeRef.current.customSections?.[csIdx];
              if (!cs || cs.type === 'custom_statement') return undefined;
              return () => {
                cleanupInlineElement(true);
                const cur = resumeRef.current;
                const copy = [...(cur.customSections || [])];
                const section = copy[csIdx];
                if (!section) return;
                const newItem = {
                  id: `citem-${Date.now()}`,
                  title: 'New Entry',
                  subtitle: section.type === 'custom_academic' ? 'Institution' : 'Organization',
                  date: '2025',
                  description: 'Add summary or achievement details here.',
                };
                copy[csIdx] = { ...section, items: [...(section.items || []), newItem] };
                onChange({ customSections: copy });
                showToast('Entry added');
                setActiveTarget(null);
                setAiOpen(false);
              };
            }

            // Standard sections ALWAYS resolve strictly by target ID prefix (never keyword substring!)
            const prefixMap: Record<string, ResumeSectionId> = {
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
            const prefix = targetId.split('-')[0];
            const sectionId =
              prefixMap[prefix] || matchSectionHeading(activeTarget.section)?.sectionId;
            if (!sectionId || !ADDABLE_SECTION_IDS.has(sectionId)) return undefined;
            return () => {
              cleanupInlineElement(true);
              addItemForSectionId(sectionId);
              setActiveTarget(null);
              setAiOpen(false);
            };
          })()}
          isSkillsGrouped={
            resumeRef.current.skillsConfig?.enableGrouping !== undefined
              ? resumeRef.current.skillsConfig.enableGrouping
              : getTemplateDefaultSkillsGrouping(resumeRef.current.templateId)
          }
          onToggleSkillGrouping={() => {
            cleanupInlineElement(true);
            const cur = resumeRef.current;
            const currentlyGrouped =
              cur.skillsConfig?.enableGrouping !== undefined
                ? cur.skillsConfig.enableGrouping
                : getTemplateDefaultSkillsGrouping(cur.templateId);
            const hasSkills = (cur.skills || []).length > 0;
            onChange({
              ...(!hasSkills
                ? {
                    skills: [
                      {
                        id: `skill-${Date.now()}`,
                        category: 'Core Skills',
                        items: ['Skill 1', 'Skill 2', 'Skill 3'],
                        enabled: true,
                      },
                    ],
                  }
                : {}),
              skillsConfig: {
                ...(cur.skillsConfig || {}),
                enableGrouping: !currentlyGrouped,
                showLevels: currentlyGrouped,
              },
            });
            setActiveTarget(null);
            setAiOpen(false);
          }}
          isTagSection={(() => {
            if (!activeTarget.id.startsWith('custom-')) return false;
            const csIdx = parseInt(activeTarget.id.split('-')[1] || '', 10);
            const cs = !Number.isNaN(csIdx) ? resumeRef.current.customSections?.[csIdx] : undefined;
            return cs?.type === 'custom_tags';
          })()}
          isTagGrouped={(() => {
            if (!activeTarget.id.startsWith('custom-')) return false;
            const csIdx = parseInt(activeTarget.id.split('-')[1] || '', 10);
            const cs = !Number.isNaN(csIdx) ? resumeRef.current.customSections?.[csIdx] : undefined;
            return Boolean(cs?.items?.some((it) => Boolean(it.title?.trim())));
          })()}
          onToggleTagGrouping={() => {
            const csIdx = parseInt(activeTarget.id.split('-')[1] || '', 10);
            if (Number.isNaN(csIdx)) return;
            cleanupInlineElement(true);
            const copy = [...(resumeRef.current.customSections || [])];
            const cs = copy[csIdx];
            if (!cs) return;
            const grouped = cs.items.some((it) => Boolean(it.title?.trim()));
            if (grouped) {
              const allTags = cs.items.flatMap((it) =>
                it.items && it.items.length > 0
                  ? it.items
                  : it.description
                  ? it.description.split(',').map((s) => s.trim()).filter(Boolean)
                  : []
              );
              copy[csIdx] = {
                ...cs,
                items: [{ id: cs.items[0]?.id || `citem-${Date.now()}`, title: '', items: allTags }],
              };
            } else {
              copy[csIdx] = {
                ...cs,
                items: cs.items.map((it, idx) => ({
                  ...it,
                  title: it.title?.trim() || (idx === 0 ? 'Core Competencies' : `Group ${idx + 1}`),
                })),
              };
            }
            onChange({ customSections: copy });
            setActiveTarget(null);
            setAiOpen(false);
          }}
          levelDisplayStyle={(() => {
            const cur = resumeRef.current;
            if (activeTarget.section === 'Skills') return cur.skillsConfig?.levelStyle;
            if (activeTarget.id.startsWith('lang-')) return cur.languagesConfig?.levelStyle;
            const cm = activeTarget.id.match(/^custom-(\d+)-/);
            if (cm) return cur.customSections?.[parseInt(cm[1], 10)]?.levelStyle;
            return undefined;
          })()}
          onSetLevelDisplayStyle={(() => {
            const cur = resumeRef.current;
            const toastFor = (style: 'text' | 'bar' | 'dots') =>
              style === 'bar' ? 'Progress bar style' : style === 'dots' ? '5-dot level style' : 'Simple text style';
            if (activeTarget.section === 'Skills') {
              return (style) => {
                cleanupInlineElement(true);
                onChange({ skillsConfig: { ...(cur.skillsConfig || {}), levelStyle: style } });
                showToast(toastFor(style));
                setActiveTarget(null);
                setAiOpen(false);
              };
            }
            if (activeTarget.id.startsWith('lang-')) {
              return (style) => {
                cleanupInlineElement(true);
                onChange({ languagesConfig: { ...(cur.languagesConfig || {}), levelStyle: style } });
                showToast(toastFor(style));
                setActiveTarget(null);
                setAiOpen(false);
              };
            }
            const cm = activeTarget.id.match(/^custom-(\d+)-/);
            if (cm) {
              const csIdx = parseInt(cm[1], 10);
              const cs = cur.customSections?.[csIdx];
              if (cs?.type === 'custom_levels') {
                return (style) => {
                  cleanupInlineElement(true);
                  const copy = [...(cur.customSections || [])];
                  copy[csIdx] = { ...copy[csIdx], levelStyle: style };
                  onChange({ customSections: copy });
                  showToast(toastFor(style));
                  setActiveTarget(null);
                  setAiOpen(false);
                };
              }
            }
            return undefined;
          })()}
          eduScoreLabel={(() => {
            const m = activeTarget.id.match(/^edu-(\d+)-/);
            if (!m) return undefined;
            return resumeRef.current.education?.[parseInt(m[1], 10)]?.gpaLabel;
          })()}
          onSetEduScoreLabel={(() => {
            const m = activeTarget.id.match(/^edu-(\d+)-/);
            if (!m) return undefined;
            const eIdx = parseInt(m[1], 10);
            return (label) => {
              cleanupInlineElement(true);
              const cur = resumeRef.current;
              const copy = [...(cur.education || [])];
              if (!copy[eIdx]) return;
              copy[eIdx] = { ...copy[eIdx], gpaLabel: label };
              onChange({ education: copy });
              showToast(label === 'none' ? 'Score label hidden' : `Label set to ${label}`);
              setActiveTarget(null);
              setAiOpen(false);
            };
          })()}
          currentFluency={(() => {
            if (!activeTarget.id.startsWith('lang-')) return undefined;
            const lIdx = parseInt(activeTarget.id.split('-')[1] || '', 10);
            return !Number.isNaN(lIdx) ? resumeRef.current.languages?.[lIdx]?.proficiency : undefined;
          })()}
          onSetFluency={(level) => {
            const lIdx = parseInt(activeTarget.id.split('-')[1] || '', 10);
            if (Number.isNaN(lIdx)) return;
            cleanupInlineElement(true);
            const copy = [...(resumeRef.current.languages || [])];
            if (!copy[lIdx]) {
              copy[lIdx] = {
                id: `lang-${Date.now()}`,
                language: 'English',
                proficiency: level,
              };
            } else {
              copy[lIdx] = { ...copy[lIdx], proficiency: level };
            }
            onChange({ languages: copy });
            setActiveTarget(null);
            setAiOpen(false);
          }}
          currentSkillLevel={(() => {
            const m = activeTarget.id.match(/^skill-(\d+)-item-(\d+)$/);
            if (!m) return undefined;
            const cat = resumeRef.current.skills?.[parseInt(m[1], 10)];
            const item = cat?.items?.[parseInt(m[2], 10)];
            return item ? cat?.levels?.[item] : undefined;
          })()}
          onSetSkillLevel={(level) => {
            const m = activeTarget.id.match(/^skill-(\d+)-item-(\d+)$/);
            if (!m) return;
            const sIdx = parseInt(m[1], 10);
            const itemIdx = parseInt(m[2], 10);
            cleanupInlineElement(true);
            const cur = resumeRef.current;
            const copy = [...(cur.skills || [])];
            if (!copy[sIdx]) {
              copy[sIdx] = {
                id: `skill-${Date.now()}`,
                category: 'Core Skills',
                items: ['Skill 1', 'Skill 2', 'Skill 3'],
                enabled: true,
              };
            }
            const itemName = copy[sIdx].items?.[itemIdx];
            if (!itemName) return;
            const nextLevels = { ...(copy[sIdx].levels || {}) };
            if (level) {
              nextLevels[itemName] = level;
            } else {
              delete nextLevels[itemName];
            }
            copy[sIdx] = { ...copy[sIdx], levels: nextLevels };
            onChange({
              skills: copy,
              skillsConfig: {
                ...(cur.skillsConfig || {}),
                showLevels: Boolean(level) || cur.skillsConfig?.showLevels,
              },
            });
            setActiveTarget(null);
            setAiOpen(false);
          }}
          onMoveOrDuplicate={(action) => {
            cleanupInlineElement(true);
            const patch = moveOrDuplicateCanvasItem(activeTarget.id, resumeRef.current, action);
            if (patch) {
              onChange(patch);
              showToast(
                action === 'duplicate' ? 'Entry duplicated' : action === 'up' ? 'Moved up' : 'Moved down'
              );
            }
            setActiveTarget(null);
            setAiOpen(false);
          }}
          onDeleteItem={(apply) => {
            cleanupInlineElement(false);
            onChange(apply());
            showToast('Entry deleted');
            setActiveTarget(null);
            setAiOpen(false);
          }}
          onOpenInForm={(step) => {
            cleanupInlineElement(true);
            setActiveTarget(null);
            setAiOpen(false);
            onSwitchToSplit(step);
          }}
        />
      )}

      {/* Subtle tactile toast for Canvas actions */}
      {enabled && toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-[#0f2219] dark:bg-[#e9f2ed] text-[#f3f6f4] dark:text-[#0f2219] text-xs font-semibold shadow-lg pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
};
