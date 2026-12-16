'use client';

import React from 'react';
import { FontFamily, ResumeData, ResumeSectionId, SkillCategory, TemplateId } from '@/types/resume';
import {
  DEFAULT_MAIN_COLUMN_SECTIONS,
  DEFAULT_SIDEBAR_COLUMN_SECTIONS,
  DEFAULT_SINGLE_COLUMN_SECTIONS,
  getEffectiveTypographyDefaults,
  getTemplateDefaults,
  hasCurrentPageSidebarContent,
  hasPageSidebarContent,
  isSectionPopulated,
  SECTION_TITLES,
} from '@/lib/templates';
import { RichText } from '@/components/common/RichText';
import { ResumeHighlights } from '@/components/common/ResumeHighlights';
import { UniversalSectionRenderer } from './common/UniversalSectionRenderer';

interface UnifiedResumeTemplateProps {
  data: ResumeData;
}

const TWO_COL_TEMPLATES = new Set<string>([
  'side', 'dark', 'right', 'exec', 'duo', 'profile', 'bento', 'nova', 'aurora', 'obsidian',
]);
const TOP_HEADER_TEMPLATES = new Set<string>([
  'exec', 'duo', 'split', 'bento', 'nova', 'aurora', 'monogram', 'obsidian',
]);
const SIDEBAR_HEADER_TEMPLATES = new Set<string>(['profile']);
const METER_TEMPLATES = new Set<string>(['nova', 'aurora', 'obsidian']);

function getFontCssStack(font?: FontFamily): string {
  switch (font) {
    case 'lora':
      return "var(--font-lora), 'Lora', Georgia, serif";
    case 'merriweather':
      return "var(--font-merriweather), 'Merriweather', Georgia, serif";
    case 'playfair':
      return "var(--font-playfair), 'Playfair Display', Georgia, serif";
    case 'garamond':
      return "var(--font-garamond), 'EB Garamond', Georgia, serif";
    case 'dm_serif':
      return "var(--font-dm-serif), 'DM Serif Display', Georgia, serif";
    case 'fraunces':
      return "var(--font-fraunces), 'Fraunces', Georgia, serif";
    case 'times':
      return "'Times New Roman', Times, Georgia, serif";
    case 'source_serif':
      return "var(--font-merriweather), 'Source Serif 4', Georgia, serif";
    case 'roboto':
      return "var(--font-roboto), 'Roboto', system-ui, sans-serif";
    case 'opensans':
      return "var(--font-opensans), 'Open Sans', system-ui, sans-serif";
    case 'sourcesans':
      return "var(--font-sourcesans), 'Source Sans 3', system-ui, sans-serif";
    case 'poppins':
      return "var(--font-poppins), 'Poppins', system-ui, sans-serif";
    case 'montserrat':
      return "var(--font-montserrat), 'Montserrat', system-ui, sans-serif";
    case 'lato':
      return "var(--font-lato), 'Lato', system-ui, sans-serif";
    case 'raleway':
      return "var(--font-raleway), 'Raleway', system-ui, sans-serif";
    case 'rubik':
      return "var(--font-rubik), 'Rubik', system-ui, sans-serif";
    case 'outfit':
      return "var(--font-outfit), 'Outfit', system-ui, sans-serif";
    case 'jakarta':
      return "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif";
    case 'manrope':
      return "var(--font-manrope), 'Manrope', system-ui, sans-serif";
    case 'space_grotesk':
      return "var(--font-space-grotesk), 'Space Grotesk', system-ui, sans-serif";
    case 'inter':
    default:
      return "var(--font-inter), 'Inter', system-ui, sans-serif";
  }
}

function getLevelPercent(level?: string): number {
  switch (level) {
    case 'Expert':
      return 95;
    case 'Advanced':
      return 82;
    case 'Intermediate':
      return 65;
    case 'Elementary':
      return 45;
    case 'Beginner':
      return 30;
    default:
      return 85;
  }
}

const UNIFIED_CSS = `
.rb-page{width:100%;min-height:100%;background:#fff;color:#222;display:flex;box-sizing:border-box;padding:var(--pm);font:var(--fs)/var(--lh) var(--bf);-webkit-print-color-adjust:exact;print-color-adjust:exact;counter-reset:rbsec}
.rb-page .rb-main{flex:1;min-width:0}
.rb-page .rb-side{display:none}
.rb-page .rb-blk{display:flow-root;padding-bottom:var(--ig)}
.rb-page .rb-blk.e{padding-bottom:var(--sg)}
.rb-page .rb-main>.rb-blk:last-child,.rb-page .rb-side>.rb-blk:last-child{padding-bottom:0}
.rb-page .rb-main>.rb-blk:last-child .mb-4{margin-bottom:0}
.rb-page h1{font:700 2.3em var(--hf);margin:0;line-height:1.1}
.rb-page .rb-ti{color:var(--ac);font-weight:600;font-size:1.1em;margin-top:.2em}
.rb-page .rb-ct{color:#555;font-size:.9em;margin-top:.4em}
.rb-page h3.rb-sh{font:700 .95em var(--hf);text-transform:uppercase;letter-spacing:.08em;margin:0 0 .5em;padding-bottom:.25em;border-bottom:1.5px solid var(--ac);color:var(--ac)}
.rb-page p{margin:.2em 0 0}
.rb-page .rb-row{display:flex;justify-content:space-between;gap:8px;font-weight:700}
.rb-page .rb-dt{font-weight:400;color:#666;font-size:.9em;white-space:nowrap}
.rb-page .rb-sub{color:#555}
.rb-page .rb-tg{display:inline-block;background:color-mix(in srgb,var(--ac) 12%,#fff);padding:.1em .6em;border-radius:999px;margin:0 .3em .3em 0;font-size:.92em}
.rb-page .rb-it{margin-bottom:var(--ig)}
.rb-page .rb-it:last-child{margin-bottom:0}
.rb-page.t-classic h3.rb-sh{color:#222;border-bottom:1px solid #bbb}
.rb-page.t-classic .rb-ti{color:#222}
.rb-page.t-modern h1{color:var(--ac)}
.rb-page.t-modern .rb-hd{border-bottom:3px solid var(--ac);padding-bottom:12px}
.rb-page.t-modern h3.rb-sh{border:0;border-left:4px solid var(--ac);padding:0 0 0 8px}
.rb-page.t-ats h1,.rb-page.t-ats .rb-ti,.rb-page.t-ats h3.rb-sh{color:#000}
.rb-page.t-ats h3.rb-sh{border-bottom:1px solid #000}
.rb-page.t-ats .rb-tg{background:none;padding:0;margin:0}
.rb-page.t-ats .rb-tg:not(:last-child)::after{content:", "}
.rb-page.t-elegant .rb-hd{text-align:center}
.rb-page.t-elegant h3.rb-sh{text-align:center;border:0;border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:.3em 0}
.rb-page.t-elegant h1{font-weight:400;letter-spacing:.06em}
.rb-page.two{padding:0}
.rb-page.two .rb-side{display:block;width:236px;flex:none;padding:var(--ct,var(--pm)) 20px var(--pm)}
.rb-page.two .rb-main{padding:var(--ct,var(--pm)) calc(var(--pm)*.8) var(--pm) 28px}
.rb-page.t-side .rb-side{background:color-mix(in srgb,var(--ac) 10%,#fff)}
.rb-page.t-dark .rb-side{background:color-mix(in srgb,var(--ac) 30%,#12161c);color:#e8ecf1}
.rb-page.t-dark .rb-side h3.rb-sh{color:#fff;border-bottom-color:rgba(255,255,255,.35)}
.rb-page.t-dark .rb-side .rb-tg{background:rgba(255,255,255,.14);color:#fff}
.rb-page.t-dark .rb-side .rb-dt,.rb-page.t-dark .rb-side .rb-sub{color:#c5ccd6}
.rb-page.t-right .rb-cols{flex-direction:row-reverse}
.rb-page.t-right .rb-side{background:#f3f4f6;border-left:3px solid var(--ac)}
.rb-page.t-right .rb-main{padding:var(--pm) 28px var(--pm) calc(var(--pm)*.8)}
.rb-page.t-banner .rb-blk.rb-hd{position:relative;isolation:isolate;padding-bottom:calc(var(--sg) + 24px)}
.rb-page.t-banner .rb-hd::before{content:"";position:absolute;z-index:-1;left:calc(var(--pm)*-1);right:calc(var(--pm)*-1);top:calc(var(--pm)*-1);bottom:var(--sg);background:var(--ac)}
.rb-page.t-banner .rb-hd h1,.rb-page.t-banner .rb-hd .rb-ti,.rb-page.t-banner .rb-hd .rb-ct{color:#fff}
.rb-page.t-timeline .rb-it{border-left:2px solid var(--ac);padding-left:14px;position:relative}
.rb-page.t-timeline .rb-row{position:relative}
.rb-page.t-timeline .rb-row::before{content:"";position:absolute;left:-20px;top:.35em;width:10px;height:10px;border-radius:50%;background:var(--ac)}
.rb-page.t-timeline .rb-dt{color:var(--ac);font-weight:600}
.rb-page.t-bars h3.rb-sh{background:var(--ac);color:#fff;border:0;padding:.3em .7em}
.rb-page.t-bars h1{color:var(--ac);text-transform:uppercase;letter-spacing:.04em}
.rb-page.t-bars .rb-tg{border-radius:3px;background:#fff;border:1px solid var(--ac)}
.rb-page .rb-cols{display:flex;flex:1;min-width:0}
.rb-page.hdt{flex-direction:column;padding:0}
.rb-page .rb-top{flex:none}
.rb-page .rb-top .rb-blk.e{padding:0}
.rb-page .rb-av{display:none}
.rb-page.hdt:not(.two) .rb-cols{padding:var(--ct,var(--pm)) var(--pm) var(--pm)}
.rb-page.t-exec .rb-top{background:var(--ac);padding:var(--pm) var(--pm) 22px}
.rb-page.t-exec .rb-top .rb-hd{display:grid;grid-template-columns:1fr auto;column-gap:24px;align-items:end}
.rb-page.t-exec .rb-hd h1,.rb-page.t-exec .rb-hd .rb-ti{grid-column:1;color:#fff}
.rb-page.t-exec .rb-hd .rb-ct{grid-column:2;grid-row:1/3;text-align:right;color:#fff}
.rb-page.t-exec .rb-side{width:220px;background:color-mix(in srgb,var(--ac) 8%,#fff)}
.rb-page.t-duo .rb-top{padding:var(--pm) var(--pm) 0}
.rb-page.t-duo .rb-top .rb-hd{border-bottom:3px double var(--ac);padding-bottom:16px;text-align:center}
.rb-page.t-duo .rb-cols,.rb-page.t-bento .rb-cols{flex-direction:row-reverse}
.rb-page.t-duo .rb-side{width:36%;background:none;border-left:1px solid #ddd;padding:var(--ct) var(--pm) var(--pm) 22px}
.rb-page.t-duo .rb-main{padding:var(--ct) 24px var(--pm) var(--pm)}
.rb-page.t-split .rb-top{padding:0}
.rb-page.t-split .rb-top .rb-hd{display:grid;grid-template-columns:1fr 240px}
.rb-page.t-split .rb-hd h1{grid-column:1;align-self:end;padding:var(--pm) 20px 0 var(--pm)}
.rb-page.t-split .rb-hd .rb-ti{grid-column:1;padding:6px 20px 24px var(--pm)}
.rb-page.t-split .rb-hd .rb-ct{grid-column:2;grid-row:1/3;background:var(--ac);color:#fff;margin:0;padding:var(--pm) 22px 24px;display:flex;flex-direction:column;justify-content:center}
.rb-page.t-bento .rb-top{padding:var(--pm) var(--pm) 0}
.rb-page.t-bento .rb-top .rb-hd{background:color-mix(in srgb,var(--ac) 12%,#fff);border-radius:14px;padding:22px 26px}
.rb-page.t-bento .rb-side{width:38%;background:none;padding:var(--ct) var(--pm) var(--pm) 10px}
.rb-page.t-bento .rb-main{padding:var(--ct) 10px var(--pm) var(--pm)}
.rb-page.t-bento h3.rb-sh{border:0;background:color-mix(in srgb,var(--ac) 14%,#fff);padding:.35em .7em;border-radius:8px}
.rb-page.t-bento .rb-it{border:1px solid #e3e3e3;border-radius:10px;padding:8px 12px;background:#fbfbfb}
.rb-page.t-profile .rb-side{background:color-mix(in srgb,var(--ac) 34%,#10141a);color:#eef1f5;width:250px}
.rb-page.t-profile .rb-side h3.rb-sh{color:#fff;border-bottom-color:rgba(255,255,255,.35)}
.rb-page.t-profile .rb-side .rb-tg{background:rgba(255,255,255,.15);color:#fff}
.rb-page.t-profile .rb-side .rb-dt,.rb-page.t-profile .rb-side .rb-sub{color:#c9d0da}
.rb-page.t-profile .rb-av{display:flex;width:84px;height:84px;border-radius:50%;background:rgba(255,255,255,.15);border:2px solid rgba(255,255,255,.6);align-items:center;justify-content:center;font:700 28px var(--hf);margin:0 auto 14px;color:#fff}
.rb-page.t-profile .rb-side .rb-hd{text-align:center}
.rb-page.t-profile .rb-side h1{font-size:1.7em;color:#fff}
.rb-page.t-profile .rb-side .rb-ti{color:#fff}
.rb-page.t-profile .rb-side .rb-ct{color:#d5dbe3;line-height:1.7}
.rb-page.t-label .rb-blk{display:grid;grid-template-columns:132px 1fr}
.rb-page.t-label .rb-blk>:not(h3.rb-sh){grid-column:2}
.rb-page.t-label .rb-blk>h3.rb-sh{grid-column:1;grid-row:1;border:0;padding:.2em 8px 0 0;margin:0;font-size:.8em}
.rb-page.t-label .rb-blk.rb-hd{display:block;border-bottom:2px solid var(--ac)}
.rb-page .rb-mt{margin:0 0 .5em}
.rb-page .rb-mt span{display:block;font-size:.92em}
.rb-page .rb-mt i{display:block;height:5px;border-radius:3px;background:rgba(0,0,0,.12);margin-top:3px;position:relative}
.rb-page .rb-mt i::after{content:"";position:absolute;inset:0 auto 0 0;width:var(--l);border-radius:3px;background:var(--ac)}
.rb-page.t-nova .rb-top{background:color-mix(in srgb,var(--ac) 9%,#fff);border-bottom:4px solid var(--ac);padding:var(--pm) var(--pm) 22px}
.rb-page.t-nova .rb-top .rb-hd,.rb-page.t-aurora .rb-top .rb-hd{display:grid;grid-template-columns:92px 1fr;column-gap:22px;align-items:center}
.rb-page.t-nova .rb-av,.rb-page.t-aurora .rb-av{display:flex;grid-row:1/4;width:92px;height:92px;border-radius:50%;align-items:center;justify-content:center;font:700 30px var(--hf);color:#fff}
.rb-page.t-nova .rb-av{background:var(--ac)}
.rb-page.t-nova .rb-hd h1,.rb-page.t-nova .rb-hd .rb-ti,.rb-page.t-nova .rb-hd .rb-ct,.rb-page.t-aurora .rb-hd h1,.rb-page.t-aurora .rb-hd .rb-ti,.rb-page.t-aurora .rb-hd .rb-ct{grid-column:2}
.rb-page.t-nova .rb-side{width:230px;background:#f4f6f8}
.rb-page.t-nova .rb-it{border-left:2px solid var(--ac);padding-left:14px;position:relative}
.rb-page.t-nova .rb-row{position:relative}
.rb-page.t-nova .rb-row::before{content:"";position:absolute;left:-20px;top:.35em;width:10px;height:10px;border-radius:50%;background:var(--ac)}
.rb-page.t-nova .rb-side .rb-it{border:0;padding:0}
.rb-page.t-nova .rb-side .rb-row::before{display:none}
.rb-page.t-aurora .rb-top{background:linear-gradient(125deg,var(--ac),color-mix(in srgb,var(--ac) 50%,#000));padding:var(--pm) var(--pm) 46px;clip-path:ellipse(80% 100% at 50% 0)}
.rb-page.t-aurora .rb-av{background:rgba(255,255,255,.18);border:3px solid #fff}
.rb-page.t-aurora .rb-hd h1,.rb-page.t-aurora .rb-hd .rb-ti,.rb-page.t-aurora .rb-hd .rb-ct{color:#fff}
.rb-page.t-aurora .rb-cols{flex-direction:row-reverse}
.rb-page.t-aurora .rb-side{width:232px;background:none;border-left:2px solid color-mix(in srgb,var(--ac) 25%,#fff);padding:var(--ct) var(--pm) var(--pm) 20px}
.rb-page.t-aurora .rb-main{padding:var(--ct) 20px var(--pm) var(--pm)}
.rb-page.t-aurora h3.rb-sh{border:0;display:inline-block;border-radius:99px;background:color-mix(in srgb,var(--ac) 13%,#fff);padding:.3em .9em;margin-bottom:.7em}
.rb-page.t-monogram .rb-top{padding:var(--pm) var(--pm) 0}
.rb-page.t-monogram .rb-top .rb-hd{display:grid;grid-template-columns:110px 1fr;column-gap:24px;align-items:center;border-bottom:1px solid #ddd;padding-bottom:18px}
.rb-page.t-monogram .rb-av{display:flex;grid-row:1/4;width:110px;height:110px;background:var(--ac);color:#fff;align-items:center;justify-content:center;font:700 44px var(--hf);border-radius:18px 0 18px 0}
.rb-page.t-monogram .rb-hd h1,.rb-page.t-monogram .rb-hd .rb-ti,.rb-page.t-monogram .rb-hd .rb-ct{grid-column:2}
.rb-page.t-monogram h3.rb-sh{counter-increment:rbsec;border:0;display:flex;align-items:baseline;gap:10px;color:#222}
.rb-page.t-monogram h3.rb-sh::before{content:counter(rbsec,decimal-leading-zero);font:700 1.9em var(--hf);color:color-mix(in srgb,var(--ac) 40%,#fff)}
.rb-page.t-monogram h3.rb-sh::after{content:"";flex:1;border-bottom:1px solid #ddd}
.rb-page.t-ribbon h3.rb-sh{display:inline-block;margin:0 0 .7em calc(var(--pm)*-1);padding:.35em 30px .35em var(--pm);background:var(--ac);color:#fff;border:0;clip-path:polygon(0 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,0 100%)}
.rb-page.t-ribbon .rb-hd h1{text-transform:uppercase;letter-spacing:.08em}
.rb-page.t-ribbon .rb-hd .rb-ct{border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:.4em 0;margin-top:.7em}
.rb-page.t-ribbon .rb-tg{border-radius:0;background:none;border-bottom:2px solid var(--ac);padding:0 .2em;margin-right:.6em}
.rb-page.t-obsidian{background:#14171c;color:#e6e9ee}
.rb-page.t-obsidian h1{color:#fff}
.rb-page.t-obsidian .rb-ti{color:color-mix(in srgb,var(--ac) 55%,#fff)}
.rb-page.t-obsidian .rb-ct,.rb-page.t-obsidian .rb-sub,.rb-page.t-obsidian .rb-dt{color:#9aa4b2}
.rb-page.t-obsidian h3.rb-sh{color:color-mix(in srgb,var(--ac) 55%,#fff);border-bottom-color:rgba(255,255,255,.18)}
.rb-page.t-obsidian .rb-top{padding:var(--pm) var(--pm) 18px}
.rb-page.t-obsidian .rb-hd::after{content:"";display:block;width:70px;height:4px;background:var(--ac);margin-top:14px}
.rb-page.t-obsidian .rb-side{width:228px;background:#1c2027}
.rb-page.t-obsidian .rb-tg{background:rgba(255,255,255,.1);color:#fff}
.rb-page.t-obsidian .rb-mt i{background:rgba(255,255,255,.15)}
`;

export const UnifiedResumeTemplate: React.FC<UnifiedResumeTemplateProps> = ({ data }) => {
  const tpl: TemplateId = (data.templateId || 'classic') as TemplateId;
  const isTwoCol = TWO_COL_TEMPLATES.has(tpl);
  const isTopHeader = TOP_HEADER_TEMPLATES.has(tpl);
  const isSidebarHeader = SIDEBAR_HEADER_TEMPLATES.has(tpl);
  const isMeter = METER_TEMPLATES.has(tpl);
  const isPage1 = !data.pageNumber || data.pageNumber === 1;

  const {
    personalInfo,
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    themeColor = '#1a73e8',
    typography,
    layout,
    spacing = 'normal',
  } = data;

  const tplDefaults = getTemplateDefaults(tpl);
  const eff = getEffectiveTypographyDefaults(tpl);
  const explicitFont = data.fontFamily && data.fontFamily !== eff.headingFont ? data.fontFamily : undefined;

  const hf = getFontCssStack(typography?.headingFont || typography?.sectionFont || explicitFont || eff.headingFont);
  const bf = getFontCssStack(typography?.bodyFont || typography?.primaryFont || explicitFont || eff.bodyFont);
  const fs = typography?.sizes?.body ?? (spacing === 'compact' ? 12.5 : spacing === 'relaxed' ? 14.5 : eff.bodySize);
  const lh = typography?.lineHeight ?? (spacing === 'compact' ? 1.35 : spacing === 'relaxed' ? 1.6 : eff.lineHeight);
  const defaultSg = tplDefaults.layout?.spacing?.betweenSections ?? 18;
  const defaultIg = tplDefaults.layout?.spacing?.betweenBlocks ?? 10;
  const pm = Math.round((layout?.margins?.topBottom ?? (spacing === 'compact' ? 0.38 : spacing === 'relaxed' ? 0.62 : 0.5)) * 96);
  const sg = Math.round(layout?.spacing?.betweenSections ?? (spacing === 'compact' ? 12 : spacing === 'relaxed' ? 24 : defaultSg));
  const ig = Math.round(layout?.spacing?.betweenBlocks ?? (spacing === 'compact' ? 6 : spacing === 'relaxed' ? 14 : defaultIg));

  const pageVars = {
    '--ac': themeColor,
    '--hf': hf,
    '--bf': bf,
    '--fs': `${fs}px`,
    '--lh': String(lh),
    '--pm': `${pm}px`,
    '--sg': `${sg}px`,
    '--ig': `${ig}px`,
    '--ct': isTopHeader && isPage1 ? '24px' : `${pm}px`,
  } as React.CSSProperties;

  const initials = (personalInfo?.fullName || 'AM')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'AM';

  const contactItems = [
    personalInfo?.email,
    personalInfo?.phone,
    personalInfo?.location,
    personalInfo?.website?.replace(/^https?:\/\//, ''),
    personalInfo?.linkedin?.replace(/^https?:\/\//, ''),
    personalInfo?.github?.replace(/^https?:\/\//, ''),
  ].filter(Boolean) as string[];

  const renderHeaderBlock = () => (
    <div data-ghost-header="true" className="rb-blk e rb-hd">
      <div className="rb-av">{initials}</div>
      <h1>{personalInfo?.fullName || 'Your Name'}</h1>
      {personalInfo?.jobTitle && (
        <div data-ghost-role="true" className="rb-ti">
          {personalInfo.jobTitle}
        </div>
      )}
      {contactItems.length > 0 && (
        <div className="rb-ct">
          {contactItems.map((c, i) => (
            <React.Fragment key={i}>
              {i > 0 && (['profile', 'split', 'exec'].includes(tpl) ? <br /> : ' · ')}
              <span>{c}</span>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );

  const renderSectionTitle = (title: string) => (
    <h3 data-ghost-section-title="true" className="rb-sh">
      {title}
    </h3>
  );

  const renderSection = (secId: ResumeSectionId, isSidebar: boolean = false) => {
    switch (secId) {
      case 'summary':
        if (!personalInfo?.summary?.trim()) return null;
        return (
          <div key="summary" data-ghost-section="summary" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.summary || 'Professional Summary')}
            <div data-ghost-item="summary-0">
              <RichText content={personalInfo.summary} />
            </div>
          </div>
        );

      case 'experience':
        if (!experience || experience.length === 0) return null;
        return (
          <div key="experience" data-ghost-section="experience" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.experience || 'Work Experience')}
            <div>
              {experience.map((exp) => (
                <div key={exp.id} data-ghost-item={exp.id} className="rb-it break-inside-avoid">
                  <div data-ghost-item-header="true">
                    <div className="rb-row">
                      <span>{exp.role}</span>
                      <span className="rb-dt">
                        {exp.startDate} &ndash; {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    {(exp.company || exp.location) && (
                      <div className="rb-sub">
                        {exp.company && <span>{exp.company}</span>}
                        {exp.company && exp.location ? ', ' : ''}
                        {exp.location && <span>{exp.location}</span>}
                      </div>
                    )}
                  </div>
                  {exp.highlights && exp.highlights.length > 0 && (
                    <ResumeHighlights highlights={exp.highlights} className="mt-1" />
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'education':
        if (!education || education.length === 0) return null;
        return (
          <div key="education" data-ghost-section="education" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.education || 'Education')}
            <div>
              {education.map((edu) => (
                <div key={edu.id} data-ghost-item={edu.id} className="rb-it break-inside-avoid">
                  <div data-ghost-item-header="true">
                    <div className="rb-row">
                      <span>{edu.degree}</span>
                      <span className="rb-dt">{edu.graduationDate}</span>
                    </div>
                    {(edu.school || edu.location || edu.gpa) && (
                      <div className="rb-sub">
                        {edu.school && <span>{edu.school}</span>}
                        {edu.school && edu.location ? ', ' : ''}
                        {edu.location && <span>{edu.location}</span>}
                        {(edu.school || edu.location) && edu.gpa ? ' · ' : ''}
                        {edu.gpa && <>GPA: <span>{edu.gpa}</span></>}
                      </div>
                    )}
                  </div>
                  {edu.highlights && edu.highlights.length > 0 && (
                    <ResumeHighlights highlights={edu.highlights} className="mt-1" />
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'projects':
        if (!projects || projects.length === 0) return null;
        return (
          <div key="projects" data-ghost-section="projects" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.projects || 'Projects')}
            <div>
              {projects.map((proj) => (
                <div key={proj.id} data-ghost-item={proj.id} className="rb-it break-inside-avoid">
                  <div data-ghost-item-header="true">
                    <div className="rb-row">
                      <span>{proj.title}</span>
                      {proj.link && (
                        <span className="rb-dt">{proj.link.replace(/^https?:\/\//, '')}</span>
                      )}
                    </div>
                    {proj.technologies && proj.technologies.length > 0 && (
                      <div className="rb-sub">{proj.technologies.join(', ')}</div>
                    )}
                  </div>
                  {proj.highlights && proj.highlights.length > 0 && (
                    <ResumeHighlights highlights={proj.highlights} className="mt-1" />
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'skills': {
        const activeSkills = (skills || []).filter((c) => c.enabled !== false && (c.items || []).length > 0);
        if (activeSkills.length === 0) return null;
        return (
          <div key="skills" data-ghost-section="skills" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.skills || 'Skills')}
            <div>
              {activeSkills.map((cat: SkillCategory, idx: number) => (
                <div key={cat.id || idx} data-ghost-item={cat.id || `skills-${idx}`} className="rb-it break-inside-avoid">
                  {cat.category && data.skillsConfig?.enableGrouping !== false && (
                    <div className="rb-sub font-semibold mb-1">{cat.category}</div>
                  )}
                  {isMeter ? (
                    <div>
                      {(cat.items || []).map((skill, sIdx) => {
                        const pct = getLevelPercent(cat.levels?.[skill]);
                        return (
                          <div key={sIdx} data-ghost-bullet={sIdx} className="rb-mt">
                            <span>{skill}</span>
                            <i style={{ '--l': `${pct}%` } as React.CSSProperties} />
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      {(cat.items || []).map((skill, sIdx) => (
                        <span key={sIdx} data-ghost-bullet={sIdx} className="rb-tg">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'certifications':
        if (!certifications || certifications.length === 0) return null;
        return (
          <div key="certifications" data-ghost-section="certifications" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.certifications || 'Certifications')}
            <div>
              {certifications.map((cert, idx) => (
                <div key={cert.id || idx} data-ghost-item={cert.id || `certifications-${idx}`} className="rb-it break-inside-avoid">
                  <div className="rb-row">
                    <span>{cert.name}</span>
                    {cert.date && <span className="rb-dt">{cert.date}</span>}
                  </div>
                  {cert.issuer && <div className="rb-sub">{cert.issuer}</div>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'languages':
        if (!languages || languages.length === 0) return null;
        return (
          <div key="languages" data-ghost-section="languages" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.languages || 'Languages')}
            <div>
              {languages.map((lang, idx) => (
                <div key={lang.id || idx} data-ghost-item={lang.id || `languages-${idx}`} className="rb-it break-inside-avoid">
                  {isMeter ? (
                    <div className="rb-mt">
                      <span>{lang.language}</span>
                      <i style={{ '--l': `${getLevelPercent(lang.proficiency)}%` } as React.CSSProperties} />
                    </div>
                  ) : (
                    <div className="rb-row">
                      <span>{lang.language}</span>
                      {lang.proficiency && <span className="rb-dt">{lang.proficiency}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'customSections': {
        const customSecs = data.customSections || [];
        if (customSecs.length === 0) return null;
        return (
          <React.Fragment key="customSections">
            {customSecs.map((sec) => (
              <div key={sec.id} data-ghost-section="customSections" className="rb-blk e">
                {renderSectionTitle(sec.title || 'Additional Information')}
                <UniversalSectionRenderer
                  omitGhostSection
                  secId="customSections"
                  data={{ ...data, customSections: [sec] }}
                  renderHeader={() => null}
                  isSidebar={isSidebar}
                  isMeter={isMeter}
                />
              </div>
            ))}
          </React.Fragment>
        );
      }

      default:
        if (!isSectionPopulated(data, secId)) return null;
        return (
          <div key={secId} data-ghost-section={secId} className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES[secId] || secId)}
            <UniversalSectionRenderer
              omitGhostSection
              secId={secId}
              data={data}
              renderHeader={() => null}
              isSidebar={isSidebar}
              isMeter={isMeter}
            />
          </div>
        );
    }
  };

  if (!isTwoCol) {
    const singleOrder = data.sectionOrder?.singleColumn || DEFAULT_SINGLE_COLUMN_SECTIONS;
    return (
      <div className={`rb-page t-${tpl}${isTopHeader ? ' hdt' : ''}`} style={pageVars}>
        <style dangerouslySetInnerHTML={{ __html: UNIFIED_CSS }} />
        {isTopHeader && isPage1 && <div className="rb-top">{renderHeaderBlock()}</div>}
        <div className="rb-cols">
          <div data-ghost-col="single" className="rb-main">
            {!isTopHeader && isPage1 && renderHeaderBlock()}
            {singleOrder.map((secId) => renderSection(secId, false))}
          </div>
        </div>
      </div>
    );
  }

  const mainOrder = data.sectionOrder?.mainColumn || DEFAULT_MAIN_COLUMN_SECTIONS;
  const sidebarOrder = data.sectionOrder?.sidebarColumn || DEFAULT_SIDEBAR_COLUMN_SECTIONS;
  const hasSidebar = hasPageSidebarContent(data, sidebarOrder);
  const hasSidebarBox = (isSidebarHeader && isPage1) || hasCurrentPageSidebarContent(data, sidebarOrder);

  return (
    <div
      className={`rb-page t-${tpl}${hasSidebar ? ' two' : ''}${isTopHeader ? ' hdt' : ''}`}
      style={pageVars}
    >
      <style dangerouslySetInnerHTML={{ __html: UNIFIED_CSS }} />
      {isTopHeader && isPage1 && <div className="rb-top">{renderHeaderBlock()}</div>}
      <div className="rb-cols">
        <div
          data-ghost-col="sidebar"
          className={hasSidebarBox ? 'rb-side' : 'rb-side !bg-transparent !border-0'}
        >
          {isSidebarHeader && isPage1 && renderHeaderBlock()}
          {hasSidebar && sidebarOrder.map((secId) => renderSection(secId, true))}
        </div>
        <div data-ghost-col="main" className="rb-main">
          {!isTopHeader && !isSidebarHeader && isPage1 && renderHeaderBlock()}
          {mainOrder.map((secId) => renderSection(secId, false))}
        </div>
      </div>
    </div>
  );
};
