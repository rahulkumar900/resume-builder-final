'use client';

import React from 'react';
import { Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import type { AiTone } from '@/lib/ai/types';
import type { CanvasEditTarget } from './types';
import { isPlaceholderText } from './placeholders';

const AI_TONES: Array<{ id: AiTone; label: string }> = [
  { id: 'metrics', label: 'Impact' },
  { id: 'leadership', label: 'Lead' },
  { id: 'concise', label: 'Short' },
  { id: 'grammar', label: 'Fix' },
];

const PROVIDER_LABELS: Record<string, string> = {
  gemini: 'Gemini AI',
  database: 'Saved AI',
  cache: 'Cached',
  heuristic: 'Offline',
};

export interface CanvasAiPopoverProps {
  activeTarget: CanvasEditTarget;
  aiLoading: boolean;
  aiTone: AiTone;
  aiSuggestions: string[];
  aiProvider?: string | null;
  onFetchAi: (target: CanvasEditTarget, tone?: AiTone, forceFresh?: boolean) => void;
  onApplyAi: (suggestion: string) => void;
  onClose: () => void;
}

/**
 * AI rewrite suggestions popover with tone switcher, provider badge, regenerate action,
 * and placeholder metric hints for Canvas rich-text fields.
 */
export const CanvasAiPopover = React.memo(function CanvasAiPopover({
  activeTarget,
  aiLoading,
  aiTone,
  aiSuggestions,
  aiProvider,
  onFetchAi,
  onApplyAi,
  onClose,
}: CanvasAiPopoverProps) {
  const isRewrite =
    Boolean(activeTarget.value?.trim()) && !isPlaceholderText(activeTarget.value);
  const providerLabel = aiProvider ? PROVIDER_LABELS[aiProvider] || aiProvider : null;
  const hasPlaceholders = aiSuggestions.some((s) => /\[[^\]]+\]/.test(s));

  return (
    <div className="pointer-events-auto mt-1.5 w-[340px] max-w-[calc(100vw-1.5rem)] rounded-xl bg-card border border-border shadow-xl p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-1">
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#14805a] dark:text-[#5ad1a2] whitespace-nowrap">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>{isRewrite ? 'Improve text' : 'AI Suggest'}</span>
          </span>
          {providerLabel && !aiLoading && (
            <span className="px-1.5 py-0.2 rounded-full bg-muted text-muted-foreground text-[9px] font-semibold whitespace-nowrap">
              {providerLabel}
            </span>
          )}
        </div>
        <div className="inline-flex items-center gap-0.5 bg-muted rounded-full p-0.5 shrink-0">
          {AI_TONES.map((t) => (
            <button
              key={t.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onFetchAi(activeTarget, t.id)}
              className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold cursor-pointer transition-colors ${
                aiTone === t.id
                  ? 'bg-[#0f2219] dark:bg-[#e9f2ed] text-[#f3f6f4] dark:text-[#0f2219]'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="inline-flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            disabled={aiLoading}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onFetchAi(activeTarget, aiTone, true)}
            className="p-0.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-40"
            title="Regenerate suggestions"
            aria-label="Regenerate suggestions"
          >
            <RefreshCw className={`w-3 h-3 ${aiLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClose}
            className="p-0.5 rounded-full hover:bg-muted text-muted-foreground cursor-pointer"
            aria-label="Close AI rewrite"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {aiLoading ? (
        <div className="flex items-center gap-2 py-3 justify-center text-[11px] text-muted-foreground">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#14805a]" />
          <span>{isRewrite ? 'Generating rewrites...' : 'Generating suggestions...'}</span>
        </div>
      ) : (
        <>
          <div className="space-y-1 max-h-56 overflow-y-auto pr-0.5">
            {aiSuggestions.slice(0, 4).map((s, idx) =>
              /^Please enter your (?:target )?Job Title/i.test(s) ? (
                <div
                  key={idx}
                  role="alert"
                  className="w-full text-left p-2.5 rounded-lg border border-amber-300/80 dark:border-amber-800/60 bg-amber-50/90 dark:bg-amber-950/40 text-[11px] text-amber-900 dark:text-amber-200 font-medium leading-snug"
                >
                  {s}
                </div>
              ) : (
                <button
                  key={idx}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onApplyAi(s)}
                  className="group w-full text-left p-2 rounded-lg border border-border bg-muted/40 hover:bg-secondary/70 hover:border-[#14805a]/40 text-[11px] text-foreground leading-snug transition-colors cursor-pointer"
                >
                  <span>{s}</span>
                  <span className="mt-1 flex items-center justify-end text-[9px] font-bold text-[#14805a] dark:text-[#5ad1a2] opacity-70 group-hover:opacity-100">
                    Click to apply
                  </span>
                </button>
              )
            )}
          </div>
          {hasPlaceholders && (
            <p className="text-[9.5px] text-muted-foreground px-0.5">
              Tip: replace bracketed placeholders like <span className="font-semibold">[X%]</span> with your real numbers.
            </p>
          )}
        </>
      )}
    </div>
  );
});
