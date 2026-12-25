import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/dashboard/Navbar';
import { Footer } from '@/components/dashboard/Footer';
import { FileText, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Plain-English terms for using ResumeBabu: you own your resume content, downloads are free without watermarks, and you are responsible for verifying your details.',
  openGraph: {
    title: 'Terms of Service | ResumeBabu',
    description:
      'Plain-English terms for using ResumeBabu. You own your resume content and exported files.',
    type: 'website',
    url: 'https://resumebabu.com/terms',
    images: [
      {
        url: 'https://resumebabu.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ResumeBabu Terms of Service',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms of Service | ResumeBabu',
    description:
      'Plain-English terms for using ResumeBabu. You own your resume content and exported files.',
    images: ['https://resumebabu.com/og-image.png'],
  },
  alternates: {
    canonical: 'https://resumebabu.com/terms',
  },
};

export default function TermsPage() {
  const lastUpdated = 'December 25, 2026';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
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
        name: 'Terms of Service',
        item: 'https://resumebabu.com/terms',
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white pt-16 transition-colors duration-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Header Section */}
        <section className="relative overflow-hidden pt-20 pb-16 sm:pt-28 sm:pb-24">
          <div className="absolute inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_25%,rgba(16,185,129,0.08),rgba(248,247,243,0))] dark:bg-[radial-gradient(ellipse_60%_50%_at_50%_25%,rgba(16,185,129,0.06),rgba(16,15,12,0))]" />

          <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 text-xs font-mono font-medium shadow-2xs mb-6">
              <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Terms of Service</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-6xl font-normal tracking-tight text-slate-900 dark:text-white leading-[1.08] max-w-4xl mx-auto">
              Simple, clear{' '}
              <span className="italic font-serif text-emerald-700 dark:text-emerald-400 font-medium">terms</span>.
            </h1>
            <p className="mt-4 text-xs sm:text-sm font-mono text-slate-500 dark:text-slate-400">
              Last updated: <span className="font-semibold text-slate-700 dark:text-slate-300">{lastUpdated}</span>
            </p>

            <div className="mt-8 p-5 rounded-2xl bg-card/90 border border-emerald-500/30 dark:border-emerald-800/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium shadow-xs text-left">
              <strong className="text-slate-900 dark:text-white">Short version:</strong> Everything you write in your resume belongs to you. We provide the editor, 26 templates, ATS checks, and PDF/Word exports—free without watermarks. Just use the site honestly, double-check any AI suggestions before applying, and don&apos;t try to break or scrape our servers.
            </div>
          </div>
        </section>

        {/* Content Document */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-5xl mx-auto border-t border-border">
          <div className="bg-card/90 backdrop-blur-xs rounded-2xl border border-border p-8 sm:p-12 shadow-xs space-y-10 text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
            {/* Section 1 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">1.</span> Using ResumeBabu
              </h2>
              <p>
                When you use ResumeBabu (resumebabu.com), you agree to these terms and our{' '}
                <Link href="/privacy" className="text-emerald-700 dark:text-emerald-400 underline underline-offset-2">
                  Privacy Policy
                </Link>
                . If you don&apos;t agree with them, please don&apos;t use the site.
              </p>
            </section>

            {/* Section 2 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">2.</span> What the site gives you
              </h2>
              <p>ResumeBabu lets you build, edit, check, and download resumes or CVs in your browser:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <li>Form mode and direct Canvas editing on A4 or Letter pages.</li>
                <li>26 single-column, two-column, and creative resume templates.</li>
                <li>ATS formatting checks and job-description keyword matching.</li>
                <li>Optional AI writing suggestions powered by Google&apos;s Gemini API.</li>
                <li>Free PDF and Word (.docx) downloads with no watermark.</li>
              </ul>
            </section>

            {/* Section 3 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">3.</span> Who owns what
              </h2>
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 text-xs font-medium space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Your resume content is yours
                </div>
                <p>
                  You keep full ownership of everything you type, paste, upload, or export—including your contact details, work history, projects, and photos.
                </p>
              </div>
              <p>
                We only process your content to display, save (if you sign in), check, and export your resume when you ask. We do not claim rights over your career history.
              </p>
              <p>
                The ResumeBabu codebase, template designs, site layout, and branding belong to ResumeBabu. Please don&apos;t copy or resell our templates or app as your own product.
              </p>
            </section>

            {/* Section 4 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">4.</span> Fair use rules
              </h2>
              <p>Please use ResumeBabu for real job applications and personal career prep. Don&apos;t:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <li>Create fake or impersonating resumes intended to deceive employers.</li>
                <li>Scrape, copy, or reverse-engineer our templates or backend APIs.</li>
                <li>Hammer our AI endpoints or PDF generator with automated traffic or spam.</li>
                <li>Try to bypass rate limits, authentication, or security controls.</li>
              </ul>
            </section>

            {/* Section 5 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">5.</span> Free access &amp; future changes
              </h2>
              <p>
                Building resumes, switching between our templates, running ATS checks, and downloading PDF/Word files are free today with no credit card required and no watermark. If we ever introduce optional paid features later, we will clearly label them before asking for payment—we won&apos;t lock existing free downloads behind a surprise paywall.
              </p>
            </section>

            {/* Section 6 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">6.</span> AI suggestions &amp; job results
              </h2>
              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Read before you send
                </div>
                <p>
                  AI can occasionally invent numbers, rephrase skills inaccurately, or exaggerate scope. Always review every line before sending a resume to an employer.
                </p>
              </div>
              <p>
                ResumeBabu helps you write and format a stronger application, but we cannot guarantee interviews, shortlists, or job offers.
              </p>
            </section>

            {/* Section 7 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">7.</span> Liability &amp; availability
              </h2>
              <p>
                We work hard to keep ResumeBabu accurate and online, but the service is provided &quot;as is.&quot; To the extent allowed by law, we aren&apos;t liable for indirect losses such as missed deadlines, rejected applications, or temporary downtime. Because browser storage can be cleared by your device, keep a downloaded PDF copy of any resume you care about.
              </p>
            </section>

            {/* Section 8 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">8.</span> Deleting your account &amp; governing law
              </h2>
              <p>
                You can stop using ResumeBabu at any time. Delete local drafts from your browser or dashboard, or email us to remove a signed-in account. These terms are governed by the laws of India.
              </p>
            </section>

            {/* Section 9 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">9.</span> Contact
              </h2>
              <p>Questions about these terms? Send us a note:</p>
              <div className="p-4 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border text-xs font-mono space-y-1">
                <div><strong className="text-slate-900 dark:text-white">Legal:</strong> legal@resumebabu.com</div>
                <div><strong className="text-slate-900 dark:text-white">Support:</strong> support@resumebabu.com</div>
              </div>
            </section>
          </div>

          {/* Quick Action Card */}
          <div className="mt-16 relative overflow-hidden rounded-3xl bg-card/90 border border-border p-8 sm:p-14 text-center shadow-xs">
            <div className="absolute inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.08),rgba(248,247,243,0))] dark:bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.06),rgba(16,15,12,0))]" />
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">Ready to build your resume<span className="text-emerald-700 dark:text-emerald-400">?</span></h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6">
              Pick a template and download a clean PDF in minutes. No credit card required.
            </p>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-700/20 transition-all cursor-pointer"
            >
              <span>Build My Resume — Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
