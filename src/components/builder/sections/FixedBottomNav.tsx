'use client';

import React from 'react';
import { SectionKey, NavItemConfig } from '@/types/builder';
import { ChevronLeft, ChevronRight, Sparkles, Download, Share2, Loader2, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FixedBottomNavProps {
  activeTab: SectionKey | 'all';
  currentStepIndex: number;
  stepKeys: SectionKey[];
  navItems: NavItemConfig[];
  onPrev: () => void;
  onNext: () => void;
  onGoToReview: () => void;
  onDownloadPdf?: () => void;
  onShare?: () => void;
  onOpenJdMatch?: () => void;
  jdMatchScore?: number | null;
  isDownloading?: boolean;
}

export const FixedBottomNav: React.FC<FixedBottomNavProps> = ({
  activeTab,
  currentStepIndex,
  stepKeys,
  navItems,
  onPrev,
  onNext,
  onGoToReview,
  onDownloadPdf,
  onShare,
  onOpenJdMatch,
  jdMatchScore,
  isDownloading = false,
}) => {
  const isReview = activeTab === 'review';
  const isAll = activeTab === 'all';

  const currentStep = navItems.find((item) => item.key === (isReview ? 'review' : stepKeys[currentStepIndex]));
  const prevStep = isReview
    ? navItems.find((item) => item.key === stepKeys[stepKeys.length - 1])
    : currentStepIndex > 0
    ? navItems.find((item) => item.key === stepKeys[currentStepIndex - 1])
    : null;

  const nextStep =
    !isReview && currentStepIndex >= 0 && currentStepIndex < stepKeys.length - 1
      ? navItems.find((item) => item.key === stepKeys[currentStepIndex + 1])
      : null;

  const isLastContentStep = !isReview && currentStepIndex === stepKeys.length - 1;

  return (
    <div className="border-t border-slate-200 dark:border-border bg-white/95 dark:bg-card/95 backdrop-blur-xs px-3 sm:px-8 lg:px-12 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-2 sm:gap-4 shrink-0 shadow-xs z-20">
      {prevStep ? (
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={onPrev}
          className="text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white gap-1 sm:gap-2 font-medium shadow-2xs px-2.5 sm:px-4 shrink-0 min-h-[42px] active:scale-[0.98] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="truncate max-w-[75px] sm:max-w-none text-xs sm:text-sm">{prevStep.label}</span>
        </Button>
      ) : (
        <div />
      )}

      {isReview ? (
        <div className="flex items-center gap-2 shrink-0">
          {onOpenJdMatch && (
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={onOpenJdMatch}
              className="gap-1.5 font-semibold text-slate-700 dark:text-slate-200 border-slate-300 dark:border-border shadow-xs px-2.5 sm:px-3.5 min-h-[42px] active:scale-[0.98] cursor-pointer"
            >
              <Target className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span className="hidden sm:inline">
                {typeof jdMatchScore === 'number' ? `JD Match (${jdMatchScore}%)` : 'JD Match'}
              </span>
            </Button>
          )}

          {onShare && (
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={onShare}
              className="gap-1.5 font-semibold text-slate-700 dark:text-slate-200 border-slate-300 dark:border-border shadow-xs px-3 sm:px-4 min-h-[42px] active:scale-[0.98] cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Share</span>
            </Button>
          )}

          {onDownloadPdf && (
            <Button
              type="button"
              variant="default"
              size="default"
              onClick={onDownloadPdf}
              disabled={isDownloading}
              className="bg-emerald-700 hover:bg-emerald-800 text-white gap-1.5 font-bold shadow-xs px-3 sm:px-4 min-h-[42px] active:scale-[0.98] cursor-pointer"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="hidden sm:inline">Generating...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </>
              )}
            </Button>
          )}
        </div>
      ) : nextStep ? (
        <Button
          type="button"
          variant="default"
          size="default"
          onClick={onNext}
          className="bg-emerald-700 hover:bg-emerald-800 text-white gap-1 sm:gap-2 font-semibold shadow-xs px-3.5 sm:px-5 shrink-0 min-h-[42px] active:scale-[0.98] cursor-pointer"
        >
          <span className="hidden sm:inline">Continue to </span>
          <span className="truncate max-w-[90px] sm:max-w-none text-xs sm:text-sm">{nextStep.label}</span>
          <ChevronRight className="w-4 h-4" />
        </Button>
      ) : (
        <div className="flex items-center gap-2 shrink-0">
          {onOpenJdMatch && (
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={onOpenJdMatch}
              className="gap-1.5 font-semibold text-slate-700 dark:text-slate-200 border-slate-300 dark:border-border shadow-xs px-2.5 sm:px-3.5 min-h-[42px] active:scale-[0.98] cursor-pointer"
            >
              <Target className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span className="hidden sm:inline">
                {typeof jdMatchScore === 'number' ? `JD Match (${jdMatchScore}%)` : 'JD Match'}
              </span>
            </Button>
          )}
          <Button
            type="button"
            variant="default"
            size="default"
            onClick={onGoToReview}
            className="bg-emerald-700 hover:bg-emerald-800 text-white gap-1.5 sm:gap-2 font-bold shadow-md shadow-emerald-700/20 px-4 sm:px-5 shrink-0 min-h-[42px] active:scale-[0.98] cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-emerald-200" />
            <span>Review</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};
