'use client';

import React from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import type { AiTone } from '@/lib/ai/types';
import type { CanvasEditTarget } from './types';

const AI_TONES: Array<{ id: AiTone; label: string }> = [
  { id: 'metrics', label: 'Impact' },
  { id: 'leadership', label: 'Lead' },
  { id: 'concise', label: 'Short' },
  { id: 'grammar', label: 'Fix' },
];

export interface CanvasAiPopoverProps {
  activeTarget: CanvasEditTarget;
  aiLoading: boolean;
  aiTone: AiTone;
  aiSuggestions: string[];
  onFetchAi: (target: CanvasEditTarget, tone?: AiTone) => void;
  onApplyAi: (suggestion: string) => void;
  onClose: () => void;
}

/**
 * AI rewrite suggestions popover with tone switcher for Canvas rich-text fields.
 */
export const CanvasAiPopover = React.memo(function CanvasAiPopover({
  activeTarget,
  aiLoading,
  aiTone,
  aiSuggestions,
  onFetchAi,
  onApplyAi,
  onClose,
}: CanvasAiPopoverProps) {
  const isRewrite = Boolean(activeTarget.value?.trim());
  return (
    <div className="pointer-events-auto mt-1.5 w-[330px] max-w-[calc(100vw-2rem)] rounded-xl bg-card border border-border shadow-xl p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-1">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#14805a] dark:text-[#5ad1a2]">
          <Sparkles className="w-3 h-3" />
          <span>{isRewrite ? 'Improve text' : 'AI Suggest'}</span>
        </span>
        <div className="inline-flex items-center gap-0.5 bg-muted rounded-full p-0.5">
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

      {aiLoading ? (
        <div className="flex items-center gap-2 py-3 justify-center text-[11px] text-muted-foreground">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#14805a]" />
          <span>Generating rewrites...</span>
        </div>
      ) : (
        <div className="space-y-1 max-h-48 overflow-y-auto pr-0.5">
          {aiSuggestions.slice(0, 3).map((s, idx) =>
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
                className="w-full text-left p-2 rounded-lg border border-border bg-muted/40 hover:bg-secondary/70 hover:border-[#14805a]/40 text-[11px] text-foreground leading-snug transition-colors cursor-pointer"
              >
                {s}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
});
