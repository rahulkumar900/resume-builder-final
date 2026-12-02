'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { Navbar } from '@/components/dashboard/Navbar';
import { Footer } from '@/components/dashboard/Footer';
import { RESUME_EXAMPLES } from '@/data/examples';

export function ResumeExamplesHubClient() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'tech' | 'fresher' | 'data' | 'business' | 'finance' | 'marketing'>('all');

  const filtered = useMemo(() => {
    return RESUME_EXAMPLES.filter((item) => {
      const matchesCat = activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCat) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.targetKeywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground pt-16 transition-colors duration-300">
      <Navbar />

      {/* Hero Header */}
      <section className="bg-transparent border-b border-border py-16 px-6 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1160px] h-80 pointer-events-none -z-10 bg-[radial-gradient(closest-side,var(--mint),transparent)] opacity-80" />
        <div className="max-w-[1160px] mx-auto space-y-5">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-secondary text-accent-foreground text-xs font-semibold border border-ring/25 shadow-2xs">
            <ShieldCheck className="w-4 h-4" />
            Real Resume Examples
          </span>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight leading-tight max-w-4xl mx-auto">
            Resume examples for{' '}
            <mark className="mark-gold">every role</mark>
          </h1>

          <p className="text-base sm:text-[17px] text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            See what a strong resume looks like for your role, why it works, and open it in the builder to swap in your own details.
          </p>

          {/* Quick Search Input */}
          <div className="max-w-xl mx-auto pt-2">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 absolute left-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by role, keyword (e.g. B.Tech, React, Tally, Java, Sales)..."
                className="w-full pl-11 pr-14 py-3.5 bg-card border border-border rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring/25 focus:border-ring transition-all shadow-2xs text-foreground placeholder:text-muted-foreground"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 text-xs text-muted-foreground hover:text-foreground font-bold p-1 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-6 py-10 space-y-8">
        {/* Category Filters Bar */}
        <div className="flex items-center justify-between gap-4 overflow-x-auto pb-2">
          <div className="flex items-center gap-2">
            {[
              { id: 'all', label: `All Examples (${RESUME_EXAMPLES.length})` },
              { id: 'tech', label: 'Tech & Engineering' },
              { id: 'fresher', label: 'Freshers & Campus' },
              { id: 'data', label: 'Data & Analytics' },
              { id: 'business', label: 'Product & Business' },
              { id: 'finance', label: 'Finance & Accounts' },
              { id: 'marketing', label: 'Marketing & Growth' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-[#14805a] text-white shadow-xs'
                    : 'bg-card text-muted-foreground hover:text-foreground border border-border'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <Link
            href="/create"
            className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#14805a] hover:bg-[#0c5c40] text-white text-sm font-semibold rounded-full shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <span>+ Build From Scratch</span>
          </Link>
        </div>

        {/* Examples Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.slug}
              className="bg-card rounded-2xl border border-border shadow-2xs hover:shadow-md hover:border-ring/50 transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-secondary text-accent-foreground border border-ring/25">
                      {item.experienceLevel}
                    </span>
                    <div className="text-xl font-bold text-foreground mt-2 group-hover:text-accent-foreground transition-colors line-clamp-1 font-serif">
                      {item.role}
                    </div>
                  </div>
                </div>

                <p className="text-[15px] text-muted-foreground leading-relaxed line-clamp-2">
                  {item.metaDescription}
                </p>

                {/* Key Skills Pills */}
                <div className="space-y-2 pt-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                    Target ATS Keywords:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.targetKeywords.slice(0, 5).map((kw) => (
                      <span
                        key={kw}
                        className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-muted text-foreground border border-border"
                      >
                        {kw}
                      </span>
                    ))}
                    {item.targetKeywords.length > 5 && (
                      <span className="text-xs font-semibold text-muted-foreground self-center">
                        +{item.targetKeywords.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-6 py-4 bg-muted/40 border-t border-border flex items-center justify-between gap-2">
                <Link
                  href={`/examples/${item.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground transition-colors"
                >
                  <span>View Example &amp; Guide</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    router.push(`/create?template=${item.recommendedTemplate}&targetRole=${encodeURIComponent(item.role)}`);
                  }}
                  className="px-4 py-1.5 bg-secondary hover:bg-[#14805a] text-accent-foreground hover:text-white font-semibold text-xs rounded-full border border-ring/25 shadow-2xs transition-all cursor-pointer"
                >
                  Use Template
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* SEO Educational Guide Block */}
        <section className="mt-16 bg-card rounded-3xl border border-border border-t-[3px] border-t-[#f2b632] p-8 sm:p-10 space-y-6 shadow-2xs">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-foreground">
              Candidate Knowledge Base
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              How to Tailor Your Resume for Indian &amp; Global Hiring
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[15px] text-muted-foreground leading-relaxed">
            <div className="space-y-2">
              <h3 className="font-bold text-foreground text-base flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-ring shrink-0" />
                1-Page vs 2-Page Rule
              </h3>
              <p>
                Freshers, college graduates (B.Tech, BCA, MCA, B.Com), and candidates with under 5 years of experience should strictly stick to a 1-page A4 format. Senior engineers, tech leads, and managers with multi-team delivery can comfortably use a structured 2-page format.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-foreground text-base flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-ring shrink-0" />
                The Google X-Y-Z Formula
              </h3>
              <p>
                Recruiters skip bullet points that read like daily job duties. Frame your accomplishments as: <em>&quot;Accomplished [X] as measured by [Y], by doing [Z]&quot;</em>. For example: <em>&quot;Reduced p99 query latency by 44% by implementing Redis multi-tier caching.&quot;</em>
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-foreground text-base flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-ring shrink-0" />
                ATS Keyword Density
              </h3>
              <p>
                Applicant Tracking Systems parse your resume for exact job description keywords. Organize technical tools into clear semantic categories (Languages, Frameworks, Databases, Cloud) instead of long unformatted paragraphs.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
            <span>
              ResumeBabu examples align with{' '}
              <a
                href="https://careerservices.fas.harvard.edu/resources/bullet-point-writing-guide/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent-foreground underline hover:no-underline font-medium"
              >
                Harvard OCS Standards
              </a>{' '}
              and{' '}
              <a
                href="https://www.ncs.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent-foreground underline hover:no-underline font-medium"
              >
                National Career Service (NCS)
              </a>
              .
            </span>
            <div className="flex flex-wrap items-center gap-2 font-semibold text-xs">
              <a
                href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fresumebabu.com%2Fexamples"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-full border border-border hover:border-ring text-foreground transition"
              >
                LinkedIn
              </a>
              <a
                href="https://api.whatsapp.com/send?text=20%2B%20Recruiter%20Resume%20Examples%20%26%20Guides%20-%20https%3A%2F%2Fresumebabu.com%2Fexamples"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-full border border-border hover:border-ring text-foreground transition"
              >
                WhatsApp
              </a>
              <a
                href="https://twitter.com/intent/tweet?text=20%2B%20Recruiter%20Resume%20Examples%20%26%20Guides&url=https%3A%2F%2Fresumebabu.com%2Fexamples"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-full border border-border hover:border-ring text-foreground transition"
              >
                X / Twitter
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
