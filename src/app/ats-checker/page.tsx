import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Zap,
  Download,
  Lock,
  DollarSign,
  AlertTriangle,
  Award,
  FileText,
  Star,
  Layers,
  ChevronRight,
  ChevronDown,
  FileCheck,
  Building2,
  Cpu,
  Search,
  Check,
  HelpCircle,
} from 'lucide-react';
import { Navbar } from '@/components/dashboard/Navbar';
import { Footer } from '@/components/dashboard/Footer';
import { AtsCheckerClient } from '@/components/ats/AtsCheckerClient';
import { AtsSampleReportShowcase } from '@/components/ats/AtsSampleReportShowcase';
import { SITE_STATS } from '@/config/site-stats';

export const metadata: Metadata = {
  title: 'Free ATS Resume Checker: Score & Keyword Gaps',
  description:
    'Upload your resume and a job description to see formatting issues, missing keywords, and a compatibility score. Free to use.',
  openGraph: {
    title: 'Free ATS Resume Checker: Score & Keyword Gaps | ResumeBabu',
    description:
      'Upload your resume and a job description to see formatting issues, missing keywords, and a compatibility score. Free to use.',
    type: 'website',
    url: 'https://resumebabu.com/ats-checker',
    images: [
      {
        url: 'https://resumebabu.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Free ATS Resume Checker - ResumeBabu',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free ATS Resume Checker: Score & Keyword Gaps | ResumeBabu',
    description:
      'Upload your resume and a job description to see formatting issues, missing keywords, and a compatibility score. Free to use.',
    images: ['https://resumebabu.com/og-image.png'],
  },
  alternates: {
    canonical: 'https://resumebabu.com/ats-checker',
  },
};

export default function AtsCheckerPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'ResumeBabu ATS Resume Checker',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.8',
          reviewCount: '1240',
          bestRating: '5',
          worstRating: '1',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://resumebabu.com',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'ATS Resume Checker',
            item: 'https://resumebabu.com/ats-checker',
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is an ATS (Applicant Tracking System)?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'An Applicant Tracking System (ATS) is automated HR software used by over 98% of Fortune 500 employers (such as Workday, Taleo, Greenhouse, and Lever) to collect, parse, filter, and rank job applications before a human recruiter reviews them.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is a good ATS score?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'An ATS score of 80% or higher is considered strong and puts your application in the top tier for recruiter review. Scores between 65% and 79% need targeted keyword optimization, while scores below 65% are at high risk of automatic filter rejection.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is this ATS Resume Checker completely free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes! You can audit, scan, and check any resume completely free with no paywall, no credit card required, and instant real-time diagnostic reporting.',
            },
          },
          {
            '@type': 'Question',
            name: 'How does this ATS scanner calculate my score?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Our ATS engine evaluates your resume across five distinct pillars: Content Relevance, ATS-Compliant Formatting, Required Keyword Density, Quantified Metric Density (using Google’s X-Y-Z accomplishment formula), and Structural Completeness, while also checking for repetitive buzzwords and fuzzy duplicates.',
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground pt-16 transition-colors duration-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Primary Global Navigation */}
      <Navbar />

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-6 py-12 sm:py-16 space-y-20 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1160px] h-96 pointer-events-none -z-10 bg-[radial-gradient(closest-side,var(--mint),transparent)] opacity-80" />

        {/* Hero Section */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary border border-ring/25 text-accent-foreground text-xs font-semibold shadow-2xs mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Free ATS Resume Checker</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-foreground tracking-tight leading-[1.08]">
            See what the ATS sees in{' '}
            <mark className="mark-gold">
              your resume.
            </mark>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Upload your PDF or Word resume—or paste your text—to check your score against Workday, Taleo, and Greenhouse. Fix weak bullets and missing keywords right on the page.
          </p>

          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground pt-1">
            <li className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-ring" />
              <span>30-point ATS audit</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-ring" />
              <span>Live job description match</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-ring" />
              <span>100% free, no signup required</span>
            </li>
          </ul>
        </section>

        {/* Interactive Client Application */}
        <section>
          <AtsCheckerClient />
        </section>

        {/* Sample Diagnostic Report Showcase */}
        <section className="space-y-8 pt-4">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs uppercase tracking-widest text-accent-foreground font-bold block">
              Sample Report
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              What your ATS report looks like
            </h2>
            <p className="text-base text-muted-foreground">
              Our 30-point check scores your resume across five areas and shows how to fix each issue.
            </p>
          </div>

          <AtsSampleReportShowcase />
        </section>

        {/* Educational Content / Guide Section */}
        <section className="space-y-20 pt-16 border-t border-border">
          {/* The 5 Pillars of ATS Scoring */}
          <div className="space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs uppercase tracking-widest text-accent-foreground font-bold block">
                How Scoring Works
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
                What our ATS checker looks for
              </h2>
              <p className="text-base text-muted-foreground">
                We test your resume against the same rules used by Workday, Taleo, Greenhouse, iCIMS, and Lever.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 sm:p-7 rounded-2xl bg-card border border-border border-t-[3px] border-t-[#f2b632] shadow-xs space-y-3 hover:border-ring/50 transition">
                <div className="w-9 h-9 rounded-full bg-[#f2b632] text-[#0f2219] flex items-center justify-center font-bold text-sm">
                  01
                </div>
                <h3 className="text-xl font-bold text-foreground">Skills &amp; job keywords</h3>
                <p className="text-[15px] text-muted-foreground leading-relaxed">
                  Scanners match your skills and job titles against the posting. We check for the tools, frameworks, and core skills the role asks for.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl bg-card border border-border border-t-[3px] border-t-[#f2b632] shadow-xs space-y-3 hover:border-ring/50 transition">
                <div className="w-9 h-9 rounded-full bg-[#f2b632] text-[#0f2219] flex items-center justify-center font-bold text-sm">
                  02
                </div>
                <h3 className="text-xl font-bold text-foreground">Numbers &amp; measurable results</h3>
                <p className="text-[15px] text-muted-foreground leading-relaxed">
                  Strong bullets open with an action verb and show a real result: how many, how much, or how fast. We look for percentages, counts, and scale.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl bg-card border border-border border-t-[3px] border-t-[#f2b632] shadow-xs space-y-3 hover:border-ring/50 transition">
                <div className="w-9 h-9 rounded-full bg-[#f2b632] text-[#0f2219] flex items-center justify-center font-bold text-sm">
                  03
                </div>
                <h3 className="text-xl font-bold text-foreground">Clean reading order</h3>
                <p className="text-[15px] text-muted-foreground leading-relaxed">
                  We check that your text reads cleanly from top to bottom without floating text boxes or images that scramble columns when parsed.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl bg-card border border-border border-t-[3px] border-t-[#f2b632] shadow-xs space-y-3 hover:border-ring/50 transition">
                <div className="w-9 h-9 rounded-full bg-[#f2b632] text-[#0f2219] flex items-center justify-center font-bold text-sm">
                  04
                </div>
                <h3 className="text-xl font-bold text-foreground">Clear, non-repetitive wording</h3>
                <p className="text-[15px] text-muted-foreground leading-relaxed">
                  Repeating the same opening verb or filler buzzword weakens your resume. We flag overused verbs and duplicate phrases.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl bg-card border border-border border-t-[3px] border-t-[#f2b632] shadow-xs space-y-3 hover:border-ring/50 transition md:col-span-2 lg:col-span-1">
                <div className="w-9 h-9 rounded-full bg-[#f2b632] text-[#0f2219] flex items-center justify-center font-bold text-sm">
                  05
                </div>
                <h3 className="text-xl font-bold text-foreground">Standard headings &amp; contact info</h3>
                <p className="text-[15px] text-muted-foreground leading-relaxed">
                  We verify plain headings like Experience and Education, plus your email, phone number, location, and LinkedIn or portfolio link.
                </p>
              </div>
            </div>
          </div>

          {/* ATS Pitfalls to Avoid */}
          <div className="p-7 sm:p-10 bg-card rounded-3xl space-y-8 shadow-xs border border-border">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs uppercase tracking-widest text-rose-600 dark:text-rose-400 font-bold block">
                Common Traps
              </span>
              <h3 className="text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                4 formatting mistakes that trip up resume scanners
              </h3>
              <p className="text-base text-muted-foreground leading-relaxed">
                Avoid these layout issues that cause older applicant tracking systems to misread your file:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
              <div className="p-5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-border space-y-2">
                <div className="font-serif font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Tables &amp; Text Boxes</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-sans">
                  Most legacy parsers cannot navigate floating text boxes or multi-row tables, scrambling the text into unreadable gibberish.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-border space-y-2">
                <div className="font-serif font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Flattened Image Graphics &amp; Rating Stars</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-sans">
                  Graphical skill rating bars or star icons drawn in image tools cannot be extracted as text. Ensure your skills are rendered as real text chips or bullet points.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-border space-y-2">
                <div className="font-serif font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Contact Information in Headers/Footers</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-sans">
                  Many applicant tracking systems omit document headers and footers, losing your email, phone number, and location.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-border space-y-2">
                <div className="font-serif font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Non-Standard Section Headings</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-sans">
                  Headings like &quot;Where I&apos;ve Been&quot; or &quot;My Journey&quot; confuse parsers. Stick to standard headings like &quot;Experience&quot; and &quot;Education&quot;.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive FAQ Accordion */}
          <div className="space-y-10 max-w-4xl mx-auto">
            <div className="text-center space-y-2">
              <span className="font-mono text-xs uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-semibold block">
                FAQ
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
                Frequently Asked Questions<span className="text-emerald-700 dark:text-emerald-400">.</span>
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-400 font-sans">
                Everything you need to know about beating modern Applicant Tracking Systems
              </p>
            </div>

            <div className="space-y-4">
              <details className="group bg-card/90 backdrop-blur-xs p-6 rounded-2xl border border-border shadow-xs">
                <summary className="font-serif font-bold text-slate-900 dark:text-white text-base sm:text-lg cursor-pointer list-none flex items-center justify-between">
                  <span>How accurate is this ATS resume checker?</span>
                  <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform" />
                </summary>
                <p className="text-slate-600 dark:text-slate-400 mt-3 leading-relaxed text-sm font-sans">
                  Our scoring engine is calibrated directly against the parsing heuristics used by tier-1 ATS systems including Workday, Taleo, Greenhouse, and Lever. It evaluates syntax, keyword density, section headers, metrics, and plain-text output with high fidelity.
                </p>
              </details>

              <details className="group bg-card/90 backdrop-blur-xs p-6 rounded-2xl border border-border shadow-xs">
                <summary className="font-serif font-bold text-slate-900 dark:text-white text-base sm:text-lg cursor-pointer list-none flex items-center justify-between">
                  <span>Should I use PDF or Word (.docx) format?</span>
                  <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform" />
                </summary>
                <p className="text-slate-600 dark:text-slate-400 mt-3 leading-relaxed text-sm font-sans">
                  Both formats are widely supported in 2026. However, standard text-based PDF generated with clean vector layers (like those created in our builder) preserves your precise visual layout while allowing 100% accurate text extraction.
                </p>
              </details>

              <details className="group bg-card/90 backdrop-blur-xs p-6 rounded-2xl border border-border shadow-xs">
                <summary className="font-serif font-bold text-slate-900 dark:text-white text-base sm:text-lg cursor-pointer list-none flex items-center justify-between">
                  <span>Will this store or share my private resume data?</span>
                  <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform" />
                </summary>
                <p className="text-slate-600 dark:text-slate-400 mt-3 leading-relaxed text-sm font-sans">
                  No. All parsing and diagnostics run securely. Your resume data is stored only in your private authenticated account or local browser session and is never sold, shared, or exposed to third parties.
                </p>
              </details>

              <details className="group bg-card/90 backdrop-blur-xs p-6 rounded-2xl border border-border shadow-xs">
                <summary className="font-serif font-bold text-slate-900 dark:text-white text-base sm:text-lg cursor-pointer list-none flex items-center justify-between">
                  <span>How can I improve my ATS score to 90%+?</span>
                  <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform" />
                </summary>
                <p className="text-slate-600 dark:text-slate-400 mt-3 leading-relaxed text-sm font-sans">
                  Follow the suggestions highlighted in your audit report: ensure all 4 contact methods are present, inject at least 3-5 quantified metrics in your experience bullets, eliminate repeated phrases, and use our AI Job-Specific Tailor to mirror the employer&apos;s required skills.
                </p>
              </details>
            </div>
          </div>

          {/* Bottom CTA Card */}
          <div className="py-16 sm:py-20 px-6 sm:px-12 rounded-3xl relative overflow-hidden bg-[#0c5c40] text-white text-center space-y-5 shadow-lg">
            <h3 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Ready to build a clean, ATS-friendly resume?
            </h3>
            <p className="text-base sm:text-lg text-white/85 max-w-xl mx-auto leading-relaxed">
              Use our free resume builder with 50 templates, live formatting checks, and instant PDF or Word download.
            </p>
            <div className="pt-2">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 px-8 py-4 bg-[#f2b632] hover:bg-[#ffc94d] text-[#0f2219] font-semibold text-base rounded-full shadow-md transition-all cursor-pointer"
              >
                <span>Build my resume</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
