import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/dashboard/Navbar';
import { Footer } from '@/components/dashboard/Footer';
import { SITE_STATS } from '@/config/site-stats';
import {
  Sparkles,
  ShieldCheck,
  Target,
  FileText,
  ArrowRight,
  Users,
  Lock,
  Globe2,
  Mail,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us & Mission | ResumeBabu',
  description:
    'Learn about ResumeBabu. We are on a mission to democratize job interview access with ATS-engineered resumes and free vector PDF downloads.',
  openGraph: {
    title: 'About Us & Mission | ResumeBabu',
    description:
      'Democratizing career opportunities with ATS precision, verifiable engineering standards, and 100% free vector PDF downloads.',
    type: 'website',
    url: 'https://resumebabu.com/about',
    images: [
      {
        url: 'https://resumebabu.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'About ResumeBabu',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us & Mission | ResumeBabu',
    description:
      'Democratizing career opportunities with ATS precision, verifiable engineering standards, and 100% free vector PDF downloads.',
    images: ['https://resumebabu.com/og-image.png'],
  },
  alternates: {
    canonical: 'https://resumebabu.com/about',
  },
};

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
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
            name: 'About',
            item: 'https://resumebabu.com/about',
          },
        ],
      },
      {
        '@type': 'AboutPage',
        name: 'About Us & Mission | ResumeBabu',
        url: 'https://resumebabu.com/about',
        mainEntity: {
          '@type': 'Organization',
          name: 'ResumeBabu Technologies',
          url: 'https://resumebabu.com',
          founder: {
            '@type': 'Person',
            name: 'Rahul Kumar',
            jobTitle: 'Founder & Engineering Lead',
          },
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Bengaluru',
            addressRegion: 'Karnataka',
            addressCountry: 'IN',
          },
          contactPoint: {
            '@type': 'ContactPoint',
            email: 'support@resumebabu.com',
            contactType: 'customer support',
          },
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-slate-900 dark:text-slate-100 flex flex-col font-sans pt-16 transition-colors duration-300 selection:bg-emerald-500 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-24 sm:pt-32 sm:pb-36">
          <div className="absolute inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_25%,rgba(16,185,129,0.08),rgba(248,247,243,0))] dark:bg-[radial-gradient(ellipse_60%_50%_at_50%_25%,rgba(16,185,129,0.06),rgba(16,15,12,0))]" />

          <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 text-xs font-mono font-medium shadow-2xs mb-6">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Our Purpose &amp; Story</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-6xl xl:text-7xl font-normal tracking-tight text-slate-900 dark:text-white leading-[1.08] max-w-4xl mx-auto">
              Democratizing career opportunities with{' '}
              <span className="italic font-serif text-emerald-700 dark:text-emerald-400 font-medium">ATS precision</span>.
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
              We started ResumeBabu with a simple belief: qualified job seekers should never lose out on interviews because of broken PDF formatting, unsearchable resume layouts, or paywalls holding their files hostage.
            </p>

            {/* Key Metric Stats Strip */}
            <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
              <div className="bg-card/90 backdrop-blur-xs p-6 rounded-2xl border border-border shadow-xs space-y-1">
                <div className="font-serif text-3xl sm:text-4xl font-bold text-emerald-700 dark:text-emerald-400">30-Point</div>
                <div className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">ATS Parser Audit</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Checks hierarchy, fonts &amp; tags</div>
              </div>
              <div className="bg-card/90 backdrop-blur-xs p-6 rounded-2xl border border-border shadow-xs space-y-1">
                <div className="font-serif text-3xl sm:text-4xl font-bold text-emerald-600 dark:text-emerald-400">95%+</div>
                <div className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">ATS Compliance</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Tested across major parsers</div>
              </div>
              <div className="bg-card/90 backdrop-blur-xs p-6 rounded-2xl border border-border shadow-xs space-y-1">
                <div className="font-serif text-3xl sm:text-4xl font-bold text-emerald-700 dark:text-emerald-400">50+</div>
                <div className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">Recruiter Layouts</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">From FAANG to campus TPO</div>
              </div>
              <div className="bg-card/90 backdrop-blur-xs p-6 rounded-2xl border border-border shadow-xs space-y-1">
                <div className="font-serif text-3xl sm:text-4xl font-bold text-emerald-700 dark:text-emerald-400">₹0</div>
                <div className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">Ransom Paywalls</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Vector PDF exports are free</div>
              </div>
            </div>
          </div>
        </section>

        {/* The Problem We Solved */}
        <section className="py-24 sm:py-32 px-4 sm:px-8 max-w-7xl mx-auto border-t border-border">
          <div className="bg-card/90 backdrop-blur-xs rounded-3xl border border-border p-8 sm:p-14 shadow-xs space-y-8">
            <div className="max-w-2xl">
              <span className="font-mono text-xs uppercase tracking-widest text-rose-600 dark:text-rose-400 font-semibold block mb-2">
                The Problem
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                Why most resumes fail before reaching a human recruiter<span className="text-rose-600 dark:text-rose-400">.</span>
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Every month, millions of applicants apply to jobs online. When recruiters search their Applicant Tracking Systems (ATS) like Workday, Taleo, Greenhouse, Lever, and Naukri, poorly structured resumes fail to parse cleanly—causing qualified candidates to get buried in search results.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="p-6 rounded-2xl bg-[#F8F7F3] dark:bg-[#161512] border border-border space-y-2">
                <div className="font-bold text-slate-900 dark:text-white text-base">Broken Graphic Columns</div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Design tools like Canva often export flattened graphics or complex floating layers that ATS parsers read scrambled or out of chronological order.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-[#F8F7F3] dark:bg-[#161512] border border-border space-y-2">
                <div className="font-bold text-slate-900 dark:text-white text-base">Watermark Ransom Paywalls</div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Legacy resume sites let you spend 45 minutes typing, then block your download behind a sneaky trial that auto-renews into an expensive monthly subscription.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-[#F8F7F3] dark:bg-[#161512] border border-border space-y-2">
                <div className="font-bold text-slate-900 dark:text-white text-base">Blind Keyword Guessing</div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Candidates submit generic one-size-fits-all resumes that miss critical skills highlighted in the job description.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Engineering Solution (Core Pillars) */}
        <section className="py-24 sm:py-32 px-4 sm:px-8 max-w-7xl mx-auto border-t border-border">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="font-mono text-xs uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-semibold block mb-2">
              Our Solution
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
              How ResumeBabu changes the game<span className="text-emerald-700 dark:text-emerald-400">.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="p-8 rounded-2xl bg-card/90 backdrop-blur-xs border border-border shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">1. ATS Engineering First</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Every template in our library is benchmarked against the text-extraction engines used by major enterprise ATS software. Our semantic single- and dual-column layouts ensure 100% selectable, accurately ordered text.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-card/90 backdrop-blur-xs border border-border shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-800">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">2. Interactive Job Tailoring</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Instead of sending generic resumes, our playground extracts keywords directly from your target job description, pinpointing missing technical skills and recommending high-impact adjustments.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-card/90 backdrop-blur-xs border border-border shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-800">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">3. 100% Free Vector PDF Downloads</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                We believe basic access to a professional resume is a right, not a luxury. Create, edit, and download crisp, 1200 DPI watermark-free vector PDFs without ever entering a credit card.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-card/90 backdrop-blur-xs border border-border shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-800">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">4. Tailored for Every Career Stage</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                From Indian campus placement rules (TPO cell compliance, 10th/12th/CGPA tables) to Wall Street finance standards and Silicon Valley tech formats, we support candidates at every milestone.
              </p>
            </div>
          </div>

          {/* Transparency & Governance: Team, Data Handling & Contact */}
          <div className="mt-20 pt-16 border-t border-border space-y-12">
            <div className="max-w-2xl">
              <span className="font-mono text-xs uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-semibold block mb-2">
                Trust &amp; Governance
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                Built with candidate trust and data ethics<span className="text-emerald-700 dark:text-emerald-400">.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-card/90 border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-800">
                  <Lock className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base">Your Data Stays Yours</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Drafts are saved locally in your browser storage by default. If you choose to sign in, cloud sync is protected with Supabase row-level security. We never sell candidate data or train public models on your resume.
                </p>
                <Link href="/privacy" className="inline-flex text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                  Read our full Privacy Policy &rarr;
                </Link>
              </div>

              <div className="p-6 rounded-2xl bg-card/90 border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-800">
                  <Globe2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base">Editorial &amp; Engineering Team</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Built in Bengaluru, India by Rahul Kumar and the ResumeBabu engineering team, software practitioners and hiring reviewers who experienced broken applicant funnels first-hand.
                </p>
                <Link href="/blog" className="inline-flex text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                  Explore our career guides &rarr;
                </Link>
              </div>

              <div className="p-6 rounded-2xl bg-card/90 border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-800">
                  <Mail className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base">Open Contact &amp; Support</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Questions, feedback, or need help with a custom template? Reach our support team anytime at{' '}
                  <a href="mailto:support@resumebabu.com" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                    support@resumebabu.com
                  </a>
                  .
                </p>
                <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                  (Average response time: under 24 hours)
                </div>
              </div>
            </div>
          </div>

          {/* Final Call to Action */}
          <div className="mt-20 relative overflow-hidden rounded-3xl bg-card/90 border border-border p-8 sm:p-14 text-center shadow-xs">
            <div className="absolute inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.08),rgba(248,247,243,0))] dark:bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.06),rgba(16,15,12,0))]" />
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-slate-900 dark:text-white">
              Ready to create a resume that gets you hired<span className="text-emerald-700 dark:text-emerald-400">?</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
              Built for software engineers, analysts, college freshers, and professionals who want a clean, recruiter-ready resume without hidden fees.
            </p>
            <div className="flex justify-center">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-700/20 transition-all cursor-pointer"
              >
                <span>Build My Resume — Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
