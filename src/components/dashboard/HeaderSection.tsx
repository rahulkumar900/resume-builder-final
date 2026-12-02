'use client';

import React from 'react';
import { Plus, FileText, CheckCircle2, Clock, Award, Sparkles } from 'lucide-react';

interface HeaderSectionProps {
  userName?: string;
  totalResumes: number;
  draftCount: number;
  completedCount: number;
  avgAtsScore: number | null;
  onNewResume: () => void;
  onOpenScore?: () => void;
}

export const HeaderSection: React.FC<HeaderSectionProps> = ({
  userName,
  totalResumes,
  draftCount,
  completedCount,
  avgAtsScore,
  onNewResume,
  onOpenScore,
}) => {
  const getScoreBadge = (score: number) => {
    if (score >= 80) return { label: 'Elite', color: 'text-accent-foreground bg-secondary border-ring/30' };
    if (score >= 65) return { label: 'Good', color: 'text-amber-800 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/50 border-amber-300/70' };
    return { label: 'Needs Work', color: 'text-rose-800 dark:text-rose-300 bg-rose-100/80 dark:bg-rose-950/50 border-rose-300/70' };
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-secondary border border-ring/25 text-accent-foreground text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Your Resumes</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {userName ? (
              <>
                Welcome back,{' '}
                <mark className="mark-gold">
                  {userName}
                </mark>
              </>
            ) : (
              'Your Professional Resumes'
            )}
          </h1>
          <p className="text-base text-muted-foreground mt-2 max-w-xl">
            Write, check, and update your resumes in one place. Export clean PDFs or Word files whenever you’re ready.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {onOpenScore && totalResumes > 0 && (
            <button
              onClick={onOpenScore}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-card hover:bg-secondary text-foreground font-semibold text-sm rounded-full border border-border shadow-2xs transition-all cursor-pointer"
            >
              <Award className="w-4 h-4 text-ring" />
              <span>ATS Audit</span>
            </button>
          )}

          <button
            onClick={onNewResume}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#14805a] hover:bg-[#0c5c40] text-white font-semibold text-sm rounded-full shadow-xs hover:shadow transition-all active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create New Resume</span>
          </button>
        </div>
      </div>

      {/* Real Live Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Total Resumes */}
        <div className="bg-card rounded-2xl border border-border border-t-[3px] border-t-[#f2b632] p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-secondary text-accent-foreground flex items-center justify-center shrink-0 border border-ring/20">
            <FileText className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <div className="text-sm text-muted-foreground font-medium">Total Resumes</div>
            <div className="text-2xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-bricolage), "Bricolage Grotesque", sans-serif' }}>
              {totalResumes}
            </div>
          </div>
        </div>

        {/* Metric 2: Completed */}
        <div className="bg-card rounded-2xl border border-border border-t-[3px] border-t-[#f2b632] p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-secondary text-accent-foreground flex items-center justify-center shrink-0 border border-ring/20">
            <CheckCircle2 className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <div className="text-sm text-muted-foreground font-medium">Ready to Apply</div>
            <div className="text-2xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-bricolage), "Bricolage Grotesque", sans-serif' }}>
              {completedCount}
            </div>
          </div>
        </div>

        {/* Metric 3: Drafts */}
        <div className="bg-card rounded-2xl border border-border border-t-[3px] border-t-[#f2b632] p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-[#f2b632]/20 text-amber-800 dark:text-[#f2b632] flex items-center justify-center shrink-0 border border-[#f2b632]/40">
            <Clock className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <div className="text-sm text-muted-foreground font-medium">In Progress</div>
            <div className="text-2xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-bricolage), "Bricolage Grotesque", sans-serif' }}>
              {draftCount}
            </div>
          </div>
        </div>

        {/* Metric 4: Average ATS Score */}
        <div className="bg-card rounded-2xl border border-border border-t-[3px] border-t-[#f2b632] p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-secondary text-accent-foreground flex items-center justify-center shrink-0 border border-ring/20">
            <Award className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm text-muted-foreground font-medium truncate">Avg. ATS Readiness</div>
            {avgAtsScore !== null ? (
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-2xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-bricolage), "Bricolage Grotesque", sans-serif' }}>
                  {avgAtsScore}%
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${getScoreBadge(avgAtsScore).color}`}>
                  {getScoreBadge(avgAtsScore).label}
                </span>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground font-medium mt-0.5">Ready to calculate</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
