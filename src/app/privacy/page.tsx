import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/dashboard/Navbar';
import { Footer } from '@/components/dashboard/Footer';
import { ShieldCheck, Lock, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Plain-English privacy policy for ResumeBabu: what data stays in your browser, what syncs when you sign in, how AI requests work, and how to delete your account.',
  openGraph: {
    title: 'Privacy Policy | ResumeBabu',
    description:
      'Plain-English privacy policy for ResumeBabu. We do not sell your personal information or your resume history.',
    type: 'website',
    url: 'https://resumebabu.com/privacy',
    images: [
      {
        url: 'https://resumebabu.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ResumeBabu Privacy Policy',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | ResumeBabu',
    description:
      'Plain-English privacy policy for ResumeBabu. We do not sell your personal information or your resume history.',
    images: ['https://resumebabu.com/og-image.png'],
  },
  alternates: {
    canonical: 'https://resumebabu.com/privacy',
  },
};

export default function PrivacyPage() {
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
        name: 'Privacy Policy',
        item: 'https://resumebabu.com/privacy',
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
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Privacy Policy</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-6xl font-normal tracking-tight text-slate-900 dark:text-white leading-[1.08] max-w-4xl mx-auto">
              How we handle your{' '}
              <span className="italic font-serif text-emerald-700 dark:text-emerald-400 font-medium">data</span>.
            </h1>
            <p className="mt-4 text-xs sm:text-sm font-mono text-slate-500 dark:text-slate-400">
              Last updated: <span className="font-semibold text-slate-700 dark:text-slate-300">{lastUpdated}</span>
            </p>

            <div className="mt-8 p-5 rounded-2xl bg-card/90 border border-emerald-500/30 dark:border-emerald-800/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium shadow-xs text-left">
              <strong className="text-slate-900 dark:text-white">Short version:</strong> You can build and download resumes without creating an account—drafts save in your own browser storage. If you sign in, we store your resumes so they sync across devices. We never sell your personal details, phone number, or resume text to recruiters or ad networks.
            </div>
          </div>
        </section>

        {/* Privacy Document */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-5xl mx-auto border-t border-border">
          <div className="bg-card/90 backdrop-blur-xs rounded-2xl border border-border p-8 sm:p-12 shadow-xs space-y-10 text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
            {/* Section 1 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">1.</span> What data we handle
              </h2>
              <p>
                ResumeBabu only handles the information needed to build, check, and export your resume:
              </p>
              <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400 pl-1">
                <div className="p-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border">
                  <strong className="text-slate-900 dark:text-white block mb-0.5">Account info (optional):</strong>
                  If you choose to sign in to sync your drafts across devices, we store your email address and basic profile name through Supabase Auth.
                </div>
                <div className="p-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border">
                  <strong className="text-slate-900 dark:text-white block mb-0.5">Resume drafts:</strong>
                  Your name, contact details, work history, education, skills, projects, and anything else you type or import. If you are not signed in, drafts stay in your browser&apos;s local storage.
                </div>
                <div className="p-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border">
                  <strong className="text-slate-900 dark:text-white block mb-0.5">Job descriptions you paste:</strong>
                  When you run the JD Match or ATS check, we process the job text you paste to highlight missing keywords and phrasing gaps.
                </div>
                <div className="p-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border">
                  <strong className="text-slate-900 dark:text-white block mb-0.5">Basic error &amp; server logs:</strong>
                  Standard technical details like browser type, page path, and error messages so we can debug crashes and keep the editor fast.
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">2.</span> What we use it for
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <li>Rendering A4/Letter resume previews and generating downloadable PDF and Word files.</li>
                <li>Running ATS formatting checks and comparing your resume against a job description.</li>
                <li>Returning bullet-point or summary rewrite suggestions when you click an AI button.</li>
                <li>Saving drafts locally and syncing them to your account if you sign in.</li>
                <li>Replying when you email us for help or report a bug.</li>
              </ul>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                We do not sell your resume data, rent email lists, or share your contact details with third-party recruiters.
              </p>
            </section>

            {/* Section 3 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">3.</span> How AI features handle your text
              </h2>
              <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800/60 text-slate-800 dark:text-slate-200 text-xs sm:text-sm space-y-2">
                <div className="font-bold flex items-center gap-1.5 text-emerald-900 dark:text-emerald-300">
                  <Lock className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  Sent only when you ask
                </div>
                <p>
                  We only send resume snippets to Google&apos;s Gemini API when you explicitly click an AI action (like rewrite suggestions or job tailoring). Editing your resume in Form or Canvas mode does not call the AI API.
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  Paid Gemini API requests are not used by Google to train its models under Google&apos;s API terms. Even so, we recommend leaving out sensitive ID numbers (such as Aadhaar, PAN, passport, or bank numbers) from any resume draft or AI prompt.
                </p>
              </div>
            </section>

            {/* Section 4 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">4.</span> Storage &amp; security
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <li><strong>Local-first drafts:</strong> Changes save automatically in your browser storage (localStorage) so you can keep working even if your connection drops.</li>
                <li><strong>HTTPS everywhere:</strong> All traffic between your browser and our servers travels over HTTPS/TLS.</li>
                <li><strong>Cloud sync (signed-in users):</strong> Synced resumes are stored in Supabase with access restricted to your authenticated account.</li>
              </ul>
            </section>

            {/* Section 5 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">5.</span> Services we rely on
              </h2>
              <p>To run ResumeBabu, we use these infrastructure providers:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                <div className="p-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border">
                  <strong className="text-slate-900 dark:text-white">Auth &amp; Database:</strong> Supabase
                </div>
                <div className="p-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border">
                  <strong className="text-slate-900 dark:text-white">Hosting:</strong> Vercel
                </div>
                <div className="p-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border">
                  <strong className="text-slate-900 dark:text-white">AI Suggestions:</strong> Google Gemini API
                </div>
                <div className="p-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border">
                  <strong className="text-slate-900 dark:text-white">PDF Rendering:</strong> Server-side Puppeteer
                </div>
              </div>
            </section>

            {/* Section 6 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">6.</span> Exporting &amp; deleting your data
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <li><strong>Download anytime:</strong> Export your resumes as PDF or Word from the builder whenever you like.</li>
                <li><strong>Delete local drafts:</strong> Clear site data in your browser settings or delete individual resumes from your dashboard.</li>
                <li><strong>Delete your account:</strong> Email us from your registered address and we will delete your account and synced resumes.</li>
              </ul>
            </section>

            {/* Section 7 */}
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-emerald-700 dark:text-emerald-400">7.</span> Updates &amp; contact
              </h2>
              <p>
                If we make meaningful changes to this policy, we will update the date at the top of this page. For privacy questions or deletion requests, email us:
              </p>
              <div className="p-4 rounded-xl bg-[#F8F7F3] dark:bg-[#161512] border border-border text-xs font-mono space-y-1">
                <div><strong className="text-slate-900 dark:text-white">Privacy:</strong> privacy@resumebabu.com</div>
                <div><strong className="text-slate-900 dark:text-white">Support:</strong> support@resumebabu.com</div>
              </div>
            </section>
          </div>

          {/* Quick Action Card */}
          <div className="mt-16 relative overflow-hidden rounded-3xl bg-card/90 border border-border p-8 sm:p-14 text-center shadow-xs">
            <div className="absolute inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.08),rgba(248,247,243,0))] dark:bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.06),rgba(16,15,12,0))]" />
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">Your resume stays yours<span className="text-emerald-700 dark:text-emerald-400">.</span></h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6">
              Draft in your browser and export clean PDFs with no watermarks.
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
