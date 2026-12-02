'use client';

import React from 'react';
import { Award, Target, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

interface QuickActionCardsProps {
  onScoreResume: () => void;
  onOpenJobScanner?: () => void;
}

export const QuickActionCards: React.FC<QuickActionCardsProps> = ({
  onScoreResume,
  onOpenJobScanner,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Card 1: ATS Compatibility Audit */}
      <div className="bg-card rounded-2xl border border-border p-6 flex flex-col justify-between shadow-2xs hover:border-ring/50 transition-all">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-full bg-[#f2b632] text-[#0f2219] flex items-center justify-center">
              <Award className="w-5 h-5 stroke-[2]" />
            </div>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary text-accent-foreground text-xs font-semibold border border-ring/25">
              <ShieldCheck className="w-3.5 h-3.5" />
              30-Point Check
            </span>
          </div>

          <h3 className="text-xl font-bold text-foreground mb-2">
            Check your ATS score
          </h3>
          <p className="text-[15px] text-muted-foreground leading-relaxed mb-6">
            See what an applicant tracking system flags in your resume — missing keywords, weak bullets, or layout issues — with clear fixes.
          </p>
        </div>

        <button
          onClick={onScoreResume}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-[#14805a] text-accent-foreground hover:text-white text-sm font-semibold rounded-full border border-ring/25 transition-all self-start cursor-pointer group"
        >
          <span>Check my resume</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Card 2: Job Description Keyword Matcher */}
      <div className="bg-card rounded-2xl border border-border p-6 flex flex-col justify-between shadow-2xs hover:border-ring/50 transition-all">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-full bg-[#f2b632] text-[#0f2219] flex items-center justify-center">
              <Target className="w-5 h-5 stroke-[2]" />
            </div>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary text-accent-foreground text-xs font-semibold border border-ring/25">
              <Sparkles className="w-3.5 h-3.5" />
              Job Match
            </span>
          </div>

          <h3 className="text-xl font-bold text-foreground mb-2">
            Match a job description
          </h3>
          <p className="text-[15px] text-muted-foreground leading-relaxed mb-6">
            Paste a job posting and compare it against your resume. See which skills are missing and add them in one click.
          </p>
        </div>

        <button
          onClick={onOpenJobScanner || onScoreResume}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-[#14805a] text-accent-foreground hover:text-white text-sm font-semibold rounded-full border border-ring/25 transition-all self-start cursor-pointer group"
        >
          <span>Match a job post</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};
