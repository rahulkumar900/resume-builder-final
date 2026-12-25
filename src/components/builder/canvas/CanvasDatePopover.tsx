'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ResumeData } from '@/types/resume';
import type { CanvasItemDateTarget } from './itemMutations';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export interface CanvasDatePopoverProps {
  dateTarget: CanvasItemDateTarget;
  dateTab: 'from' | 'to';
  yearStart: number;
  selectedYear: number;
  monthFmt: 'short' | 'numeric';
  onTabChange: (tab: 'from' | 'to') => void;
  onShiftYears: (delta: number) => void;
  onSelectYear: (year: number) => void;
  onPickMonth: (monthIndex: number) => void;
  onPickYearOnly: () => void;
  onToggleMonthFmt: (fmt: 'short' | 'numeric') => void;
  onTogglePresent: () => void;
}

/**
 * Enhancv-style From / To month-and-year picker popover for Canvas date fields.
 * Memoized to avoid re-rendering when parent toolbar position or unrelated state updates.
 */
export const CanvasDatePopover = React.memo(function CanvasDatePopover({
  dateTarget,
  dateTab,
  yearStart,
  selectedYear,
  monthFmt,
  onTabChange,
  onShiftYears,
  onSelectYear,
  onPickMonth,
  onPickYearOnly,
  onToggleMonthFmt,
  onTogglePresent,
}: CanvasDatePopoverProps) {
  return (
    <div
      onMouseDown={(e) => e.preventDefault()}
      className="pointer-events-auto mt-1.5 w-[268px] rounded-xl bg-card border border-border shadow-xl overflow-hidden text-xs"
    >
      {dateTarget.isRange && (
        <div className="grid grid-cols-2 border-b border-border text-center font-semibold">
          <button
            type="button"
            onClick={() => onTabChange('from')}
            className={`py-2 cursor-pointer transition-colors ${
              dateTab === 'from'
                ? 'bg-card text-[#10b981] border-b-2 border-[#10b981]'
                : 'bg-muted/50 text-muted-foreground hover:text-foreground'
            }`}
          >
            From
          </button>
          <button
            type="button"
            onClick={() => onTabChange('to')}
            className={`py-2 cursor-pointer transition-colors ${
              dateTab === 'to'
                ? 'bg-card text-[#10b981] border-b-2 border-[#10b981]'
                : 'bg-muted/50 text-muted-foreground hover:text-foreground'
            }`}
          >
            To
          </button>
        </div>
      )}

      <div className="p-2.5 space-y-2.5">
        {dateTarget.isRange && dateTab === 'to' && (
          <button
            type="button"
            onClick={onTogglePresent}
            className={`w-full py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
              dateTarget.current
                ? 'border-[#10b981] bg-emerald-50 dark:bg-emerald-950/50 text-[#10b981]'
                : 'border-border hover:bg-muted text-foreground'
            }`}
          >
            {dateTarget.current ? '✓ Currently here (Present)' : 'Set as Present / Ongoing'}
          </button>
        )}

        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => onShiftYears(-11)}
            className="p-1 rounded hover:bg-muted text-muted-foreground cursor-pointer"
            title="Previous years"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-semibold text-muted-foreground">
            {yearStart} &ndash; {yearStart + 10}
          </span>
          <button
            type="button"
            onClick={() => onShiftYears(11)}
            className="p-1 rounded hover:bg-muted text-muted-foreground cursor-pointer"
            title="Next years"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 border-b border-border pb-2">
          {Array.from({ length: 11 }, (_, i) => yearStart + i).map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => onSelectYear(yr)}
              className={`py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                selectedYear === yr
                  ? 'bg-[#10b981] text-white font-bold'
                  : 'hover:bg-muted text-foreground'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-1">
          {MONTHS.map((m, mIdx) => (
            <button
              key={m}
              type="button"
              onClick={() => onPickMonth(mIdx)}
              className="py-1.5 rounded hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-[#10b981] text-[11px] font-medium text-foreground cursor-pointer transition-colors"
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border text-[10px]">
          <button
            type="button"
            onClick={onPickYearOnly}
            className="px-2 py-0.5 rounded-full border border-border hover:border-[#10b981] hover:text-[#10b981] font-semibold cursor-pointer transition-colors"
          >
            Use {selectedYear}
          </button>
          <div className="inline-flex rounded-full bg-muted p-0.5">
            <button
              type="button"
              onClick={() => onToggleMonthFmt('short')}
              className={`px-2 py-0.5 rounded-full cursor-pointer ${
                monthFmt === 'short' ? 'bg-card text-foreground font-semibold shadow-2xs' : 'text-muted-foreground'
              }`}
            >
              Jan {selectedYear}
            </button>
            <button
              type="button"
              onClick={() => onToggleMonthFmt('numeric')}
              className={`px-2 py-0.5 rounded-full cursor-pointer ${
                monthFmt === 'numeric' ? 'bg-card text-[#10b981] font-semibold shadow-2xs' : 'text-muted-foreground'
              }`}
            >
              01/{selectedYear}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export { MONTHS };
export type { ResumeData };
