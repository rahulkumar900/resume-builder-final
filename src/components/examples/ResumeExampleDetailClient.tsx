'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  AlertCircle,
  HelpCircle,
  X,
} from 'lucide-react';
import { ResumeExample, RESUME_EXAMPLES } from '@/data/examples';
import { DynamicResumeCardPreview } from '@/components/dashboard/DynamicResumeCardPreview';
import { saveResume } from '@/lib/storage';
import { downloadResumeDocx } from '@/lib/export/docxExporter';

interface ResumeExampleDetailClientProps {
  example: ResumeExample;
}

export const ResumeExampleDetailClient: React.FC<ResumeExampleDetailClientProps> = ({
  example,
}) => {
  const router = useRouter();
  const [copiedBulletIdx, setCopiedBulletIdx] = useState<number | null>(null);
  const [copiedKeywords, setCopiedKeywords] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const handleCopyBullet = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletIdx(idx);
    setTimeout(() => setCopiedBulletIdx(null), 2000);
  };

  const handleCopyKeywords = () => {
    navigator.clipboard.writeText(example.targetKeywords.join(', '));
    setCopiedKeywords(true);
    setTimeout(() => setCopiedKeywords(false), 2000);
  };

  const handleCopyResumeText = () => {
    const p = example.sampleResumeData.personalInfo;
    const expText = example.sampleResumeData.experience
      .map(
        (e) =>
          `${e.role} — ${e.company} (${e.startDate} - ${e.current ? 'Present' : e.endDate})\n${e.highlights.map((h) => `• ${h}`).join('\n')}`
      )
      .join('\n\n');
    const eduText = example.sampleResumeData.education
      .map((ed) => `${ed.degree} — ${ed.school} (${ed.graduationDate})`)
      .join('\n');
    const skillText = example.sampleResumeData.skills
      .map((s) => `${s.category}: ${s.items.join(', ')}`)
      .join('\n');

    const fullText = [
      p.fullName,
      `${p.jobTitle} | ${p.location} | ${p.email} | ${p.phone}`,
      '',
      'SUMMARY',
      p.summary,
      '',
      'EXPERIENCE',
      expText,
      '',
      'EDUCATION',
      eduText,
      '',
      'SKILLS',
      skillText,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(fullText);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleDownloadWord = async () => {
    await downloadResumeDocx(example.sampleResumeData, example.slug);
  };

  const handleCustomizeInBuilder = () => {
    const newId = `resume-${Date.now()}`;
    const cloneData = {
      ...example.sampleResumeData,
      id: newId,
      title: `${example.role} - Custom Resume`,
      updatedAt: 'Just now',
    };
    saveResume(cloneData);
    router.push(`/builder/${newId}`);
  };

  const otherExamples = RESUME_EXAMPLES.filter((e) => e.slug !== example.slug).slice(0, 3);
  const shareUrl = `https://resumebabu.com/examples/${example.slug}`;

  return (
    <div className="bg-background text-foreground">
      {/* SPLIT HERO + LIVE A4 PREVIEW */}
      <section className="py-12 sm:py-16 px-6 border-b border-border relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[60%] h-full pointer-events-none -z-10 bg-[radial-gradient(closest-side,var(--mint),transparent)] opacity-85" />
        <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Role Title, Description & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link
                href="/examples"
                className="inline-flex items-center gap-1 hover:text-accent-foreground transition font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>All Resume Examples</span>
              </Link>
              <span>/</span>
              <span className="text-foreground font-semibold">{example.role}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-secondary border border-ring/25 text-accent-foreground text-xs font-semibold">
                {example.experienceLevel} • ATS Verified
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-card border border-border text-muted-foreground text-xs font-semibold">
                Template: {example.recommendedTemplate.toUpperCase()}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.08]">
              {example.role}{' '}
              <mark className="mark-gold">Resume Example</mark>
            </h1>

            <p className="text-base sm:text-[17px] text-muted-foreground leading-relaxed">
              {example.metaDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleCustomizeInBuilder}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#14805a] hover:bg-[#0c5c40] text-white font-semibold text-sm transition shadow-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Use This {example.role} Template</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDownloadWord}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-border bg-card hover:border-ring text-foreground font-semibold text-sm transition cursor-pointer"
              >
                <Download className="w-4 h-4 text-ring" />
                <span>Word (.docx)</span>
              </button>
              <button
                type="button"
                onClick={handleCopyResumeText}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-border bg-card hover:border-ring text-foreground font-semibold text-sm transition cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-4 h-4 text-ring" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground pt-1">
              <li className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-ring" />
                <span>100% ATS-friendly layout</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-ring" />
                <span>PDF &amp; Word export</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-ring" />
                <span>Pre-filled in builder</span>
              </li>
            </ul>
          </div>

          {/* Right: Live Sample Sheet */}
          <div className="lg:col-span-6">
            <div className="bg-card rounded-3xl border border-border p-4 sm:p-6 shadow-md">
              <div className="flex items-center justify-between gap-2 mb-4 px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-accent-foreground">
                  Live A4 Resume Sample
                </span>
                <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-secondary text-accent-foreground border border-ring/25">
                  100% ATS Compliant
                </span>
              </div>
              <div className="bg-muted/60 p-3 sm:p-5 rounded-2xl border border-border flex justify-center">
                <div className="w-full max-w-[460px] rounded-sm overflow-hidden shadow-md border border-border bg-white">
                  <DynamicResumeCardPreview resume={example.sampleResumeData} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY THIS RESUME WORKS (MINT BAND) */}
      <section className="py-16 px-6 bg-secondary/50 border-b border-border">
        <div className="max-w-[1160px] mx-auto space-y-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs uppercase tracking-widest text-accent-foreground font-bold block">
              Why It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Why this {example.role} resume works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {example.whyItWorks.map((item, idx) => (
              <div
                key={idx}
                className="bg-card rounded-2xl border border-border border-t-[3px] border-t-[#f2b632] p-6 space-y-2 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#f2b632] text-[#0f2219] flex items-center justify-center font-bold text-sm shrink-0">
                    0{idx + 1}
                  </span>
                  <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                </div>
                <p className="text-[15px] text-muted-foreground leading-relaxed pl-11">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOP ATS KEYWORDS & SKILLS TAXONOMY */}
      <section className="py-16 px-6 max-w-[1160px] mx-auto border-b border-border space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-accent-foreground font-bold block mb-1.5">
              Target Keywords
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Keywords to include for {example.role}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopyKeywords}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-card hover:border-ring text-foreground text-sm font-semibold rounded-full border border-border transition cursor-pointer"
          >
            {copiedKeywords ? (
              <>
                <Check className="w-4 h-4 text-ring" />
                <span>Copied Keywords!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy All Keywords</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {Object.entries(example.skillsGrouped).map(([catName, skills]) => (
            <div key={catName} className="bg-card rounded-2xl border border-border p-6 space-y-3 shadow-2xs">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {catName}
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((sk) => (
                  <span
                    key={sk}
                    className="text-sm font-medium px-3 py-1 rounded-lg bg-muted text-foreground border border-border"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* COPYABLE X-Y-Z EXPERIENCE BULLETS */}
      <section className="py-16 px-6 max-w-[1160px] mx-auto border-b border-border space-y-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-accent-foreground font-bold block mb-1.5">
            Google X-Y-Z Formula
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Copyable {example.role} Bullet Points
          </h2>
          <p className="text-base text-muted-foreground mt-1.5">
            Click copy on any accomplishment bullet to adapt it for your own resume.
          </p>
        </div>

        <div className="space-y-3">
          {example.experienceBullets.map((bullet, idx) => (
            <div
              key={idx}
              className="bg-card p-5 rounded-2xl border border-border flex items-start justify-between gap-4 hover:border-ring/50 transition"
            >
              <p className="text-[15px] text-foreground leading-relaxed">
                • {bullet}
              </p>
              <button
                type="button"
                onClick={() => handleCopyBullet(bullet, idx)}
                className="p-2.5 rounded-full bg-background hover:text-accent-foreground border border-border shrink-0 transition cursor-pointer"
                title="Copy bullet point"
              >
                {copiedBulletIdx === idx ? (
                  <Check className="w-4 h-4 text-ring" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* COMMON MISTAKES & INTERVIEW PREP */}
      <section className="py-16 px-6 max-w-[1160px] mx-auto border-b border-border space-y-14">
        <div className="space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
            <AlertCircle className="w-4 h-4" />
            <span>Common Application Pitfalls</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Mistakes to Avoid for {example.role} Applications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {example.commonMistakes.map((mistake, idx) => (
              <div
                key={idx}
                className="bg-card p-5 rounded-2xl border border-border flex items-start gap-3 text-[15px] text-foreground"
              >
                <X className="w-4 h-4 text-rose-600 shrink-0 mt-1" />
                <span>{mistake}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-foreground">
            <HelpCircle className="w-4 h-4" />
            <span>Interview Preparation</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Key Interview Questions for {example.role}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {example.interviewQuestions.map((qObj, idx) => (
              <div
                key={idx}
                className="bg-card p-6 rounded-2xl border border-border space-y-2 shadow-2xs"
              >
                <div className="text-base font-bold text-foreground">
                  Q: {qObj.q}
                </div>
                <div className="text-[15px] text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-accent-foreground">
                    Recruiter Tip:
                  </span>{' '}
                  {qObj.tip}
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Resume formatting standards aligned with{' '}
            <a
              href="https://careerservices.fas.harvard.edu/resources/bullet-point-writing-guide/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-foreground underline hover:no-underline font-medium"
            >
              Harvard OCS Action-Verb Guidelines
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
          </p>
        </div>
      </section>

      {/* EXPLORE MORE EXAMPLES */}
      <section className="py-16 px-6 max-w-[1160px] mx-auto border-b border-border space-y-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-accent-foreground font-bold block mb-1.5">
            Related Resume Samples
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Explore More Career Resume Examples
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {otherExamples.map((ex) => (
            <Link
              key={ex.slug}
              href={`/examples/${ex.slug}`}
              className="bg-card p-6 rounded-2xl border border-border hover:border-ring/50 transition flex flex-col justify-between space-y-3 group"
            >
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-secondary text-accent-foreground">
                  {ex.experienceLevel}
                </span>
                <div className="font-bold text-foreground text-lg mt-2.5 font-serif">
                  {ex.role}
                </div>
                <p className="text-[15px] text-muted-foreground mt-1.5 line-clamp-2">
                  {ex.metaDescription}
                </p>
              </div>
              <span className="text-sm font-semibold text-accent-foreground inline-flex items-center gap-1">
                <span>View Example &amp; Guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* SOCIAL SHARE & FINAL CTA */}
      <section className="py-16 px-6 max-w-[1160px] mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card border border-border px-6 py-4">
          <span className="text-sm font-semibold text-foreground">
            Share this {example.role} Resume Example on ResumeBabu:
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full border border-border hover:border-ring text-foreground transition"
            >
              LinkedIn
            </a>
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${example.role} Resume Example - ${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full border border-border hover:border-ring text-foreground transition"
            >
              WhatsApp
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`${example.role} Resume Example`)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full border border-border hover:border-ring text-foreground transition"
            >
              X / Twitter
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full border border-border hover:border-ring text-foreground transition"
            >
              Facebook
            </a>
          </div>
        </div>

        <div className="rounded-3xl bg-[#0c5c40] text-white p-8 sm:p-12 text-center shadow-lg">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
            Ready to Build Your {example.role} Resume?
          </h2>
          <p className="text-base text-white/85 max-w-xl mx-auto mb-6">
            Pre-load this {example.role} resume format and example bullet points on ResumeBabu and export your ATS-ready PDF in minutes.
          </p>
          <button
            type="button"
            onClick={handleCustomizeInBuilder}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#f2b632] hover:bg-[#ffc94d] text-[#0f2219] font-semibold text-sm transition shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Customize This Resume (Free PDF)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
