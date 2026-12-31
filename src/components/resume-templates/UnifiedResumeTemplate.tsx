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
import { formatEducationScore } from '@/lib/educationScore';
import { getLevelDots, getLevelPercent } from '@/lib/levelMetrics';
import { ConcordanceDotRow, ConcordanceMatrixHeader } from './common/ConcordanceDotMatrix';
import { UniversalSectionRenderer } from './common/UniversalSectionRenderer';

interface UnifiedResumeTemplateProps {
  data: ResumeData;
}

export const ConcordanceRolesContext = React.createContext<string[] | null>(null);
/** When true (e.g. template gallery/example previews), render the candidate name as a div instead of h1 to preserve single-H1 page semantics. */
export const ResumePreviewHeadingContext = React.createContext<boolean>(false);

export function buildConcordanceRoles(data: ResumeData): string[] {
  const experience = data.experience || [];
  const projects = data.projects || [];
  return [
    ...experience.map((e) => `${e.role || ''} ${e.company || ''} ${(e.highlights || []).join(' ')}`.toLowerCase()),
    ...projects.map((p) => `${p.title || ''} ${(p.technologies || []).join(' ')} ${(p.highlights || []).join(' ')}`.toLowerCase()),
  ].slice(0, 8);
}

const TWO_COL_TEMPLATES = new Set<string>([
  'side', 'dark', 'right', 'exec', 'duo', 'bento', 'nova', 'aurora', 'obsidian', 'signature',
]);
const TOP_HEADER_TEMPLATES = new Set<string>([
  'exec', 'duo', 'split', 'bento', 'nova', 'aurora', 'monogram', 'obsidian', 'signature',
]);
const SIDEBAR_HEADER_TEMPLATES = new Set<string>([]);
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

const UNIFIED_CSS = `
.rb-page{width:100%;min-height:100%;background:#fff;color:#222;display:flex;box-sizing:border-box;padding:var(--pm);font:var(--fs)/var(--lh) var(--bf);-webkit-print-color-adjust:exact;print-color-adjust:exact}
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
.rb-page.t-ats .rb-tg:not(:last-child)::after{content:",";margin-right:.35em}
.rb-page.t-ats .rb-card{background:none!important;border:0!important;padding:0!important;border-radius:0!important}
.rb-page.t-ats .rb-dots{display:none!important}
.rb-page.t-ats .rb-stat-val{color:#000!important}
.rb-page.t-ats .rb-k{border-left:0;padding-left:0}
.rb-page.t-ats .rb-k b,.rb-page.t-ats .rb-rf em{color:#000}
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
.rb-page.t-label .rb-blk{display:grid;grid-template-columns:132px minmax(0,1fr);column-gap:8px;align-items:start}
.rb-page.t-label .rb-blk>:not(h3.rb-sh){grid-column:2;min-width:0}
.rb-page.t-label .rb-blk>h3.rb-sh{grid-column:1;grid-row:1;border:0;padding:.2em 4px 0 0;margin:0;font-size:.8em;overflow-wrap:anywhere;align-self:start}
.rb-page.t-label .rb-blk.rb-hd{display:block;border-bottom:2px solid var(--ac)}
.rb-page .rb-mt{margin:0 0 .5em}
.rb-page .rb-mt span{display:block;font-size:.92em}
.rb-page .rb-mt i{display:block;height:5px;border-radius:3px;background:rgba(0,0,0,.12);margin-top:3px;position:relative}
.rb-page .rb-mt i::after{content:"";position:absolute;inset:0 auto 0 0;width:var(--l);border-radius:3px;background:var(--ac)}
.rb-page .rb-mtd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 .42em}
.rb-page .rb-mtd span{font-size:.92em;min-width:0;overflow-wrap:anywhere}
.rb-page .rb-mtd .rb-dot-row{display:inline-flex;align-items:center;gap:4px;flex:none}
.rb-page .rb-mtd .rb-dot-row i{width:8px;height:8px;border-radius:50%;background:#dfe3e9;display:inline-block}
.rb-page .rb-mtd .rb-dot-row i.on{background:var(--ac)}
.rb-page.t-obsidian .rb-mtd .rb-dot-row i,.rb-page.t-dark .rb-side .rb-mtd .rb-dot-row i{background:rgba(255,255,255,.2)}
.rb-page.t-obsidian .rb-mtd .rb-dot-row i.on{background:color-mix(in srgb,var(--ac) 65%,#fff)}
.rb-page.t-dark .rb-side .rb-mtd .rb-dot-row i.on{background:#fff}
.rb-page.t-ats .rb-mtd .rb-dot-row i.on{background:#000}
.rb-page.t-concordance .rb-mtd{padding:3px 0;margin:0}
.rb-page.t-concordance .rb-mtd .rb-dot-row{gap:8px}
.rb-page.t-concordance .rb-mtd .rb-dot-row i{width:8px;height:8px;background:#dfe3e9}
.rb-page.t-concordance .rb-mtd .rb-dot-row i.on{width:8px;height:8px;background:var(--ac)}
.rb-page.t-concordance .rb-mx.rb-mx-flat{border-bottom:0}
.rb-page.t-concordance .rb-mx.rb-mx-flat i,.rb-page.t-concordance .rb-mx.rb-mx-flat i.on{width:8px;height:8px}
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
.rb-page.t-colorblock{position:relative;padding-left:calc(var(--pm) + 26px)}
.rb-page.t-colorblock::before{content:"";position:absolute;left:0;top:0;bottom:0;width:14px;background:var(--ac)}
.rb-page.t-colorblock::after{content:"";position:absolute;left:14px;top:0;bottom:0;width:7px;background:var(--ac);opacity:.35}
.rb-page.t-colorblock h1{font-size:2.6em}
.rb-page.t-colorblock .rb-hd{border-bottom:2px solid #222;padding-bottom:12px;margin-bottom:var(--sg)}
.rb-page.t-colorblock h3.rb-sh{border:0;display:flex;align-items:center;gap:8px;color:#222}
.rb-page.t-colorblock h3.rb-sh::before{content:"";width:14px;height:14px;background:var(--ac);flex:none}
.rb-page.t-metro .rb-main{border-left:4px solid var(--ac);padding-left:24px;margin-left:10px}
.rb-page.t-metro h3.rb-sh{position:relative;border:0;display:inline-block;background:var(--ac);color:#fff;padding:.2em .9em;border-radius:99px}
.rb-page.t-metro h3.rb-sh::before{content:"";position:absolute;left:-35px;top:50%;margin-top:-9px;width:12px;height:12px;border:3px solid var(--ac);background:#fff;border-radius:50%;box-sizing:content-box}
.rb-page.t-metro .rb-row{position:relative}
.rb-page.t-metro .rb-row::before{content:"";position:absolute;left:-30px;top:.4em;width:8px;height:8px;border-radius:50%;background:var(--ac)}
.rb-page.t-stamp{border:6px double var(--ac)}
.rb-page.t-stamp .rb-hd{text-align:center;border-bottom:2px solid var(--ac);padding-bottom:12px;margin-bottom:var(--sg)}
.rb-page.t-stamp h1{letter-spacing:.12em;text-transform:uppercase}
.rb-page.t-stamp .rb-av{display:flex;width:64px;height:64px;margin:0 auto 10px;border:3px double var(--ac);border-radius:50%;color:var(--ac);align-items:center;justify-content:center;font:700 22px var(--hf);transform:rotate(-10deg)}
.rb-page.t-stamp h3.rb-sh{display:inline-block;border:2px solid var(--ac);color:var(--ac);padding:.2em .8em;border-radius:3px;transform:rotate(-1.5deg)}
.rb-page.t-swiss h1{font:800 3em var(--hf);line-height:.95;letter-spacing:-.02em}
.rb-page.t-swiss .rb-hd{border-top:10px solid var(--ac);padding-top:14px}
.rb-page.t-swiss .rb-ti{color:#111;font-weight:500}
.rb-page.t-swiss h3.rb-sh{counter-increment:rbsec;border:0;border-top:3px solid #111;padding-top:6px;color:#111;font-size:.85em;display:flex;gap:10px}
.rb-page.t-swiss h3.rb-sh::before{content:counter(rbsec);color:var(--ac);font-weight:800}
.rb-page.t-swiss .rb-it .rb-row{display:grid;grid-template-columns:120px 1fr;column-gap:8px;align-items:baseline}
.rb-page.t-swiss .rb-it .rb-row>span:first-child{grid-column:2;grid-row:1;min-width:0}
.rb-page.t-swiss .rb-it .rb-row>.rb-dt{grid-column:1;grid-row:1;text-align:left;font-weight:600;color:#111;white-space:normal;min-width:0;overflow-wrap:anywhere}
.rb-page.t-swiss .rb-it:has(.rb-row)>:not(.rb-row):not([data-ghost-item-header]),.rb-page.t-swiss [data-ghost-item-header]>.rb-sub,.rb-page.t-swiss .rb-it:not(:has(.rb-row)),.rb-page.t-swiss .rb-blk[data-ghost-section="summary"]>div,.rb-page.t-swiss .rb-blk[data-ghost-section="skills"]>div,.rb-page.t-swiss .rb-blk[data-ghost-section="declaration"]>div,.rb-page.t-swiss .rb-blk[data-ghost-section="interests"]>div,.rb-page.t-swiss .rb-blk[data-ghost-section="testScores"]>div,.rb-page.t-swiss .rb-blk[data-ghost-section="references"] .rb-rfs,.rb-page.t-swiss .rb-blk[data-ghost-section="customSections"] .grid,.rb-page.t-swiss .rb-blk[data-ghost-section="customSections"] .rb-kp,.rb-page.t-swiss .rb-blk[data-ghost-section="customSections"] .rb-rfs{margin-left:128px}
.rb-page.t-swiss .rb-blk[data-ghost-section="skills"] .rb-it,.rb-page.t-swiss .rb-blk[data-ghost-section="languages"] .rb-it:not(:has(.rb-row)){margin-left:0}
.rb-page .rb-sig{display:none}
.rb-page.t-signature .rb-top{background:color-mix(in srgb,var(--ac) 22%,#0b0f17);color:#fff;padding:var(--pm) var(--pm) 26px;border-bottom:4px solid #c9a24b}
.rb-page.t-signature .rb-top .rb-hd{display:grid;grid-template-columns:1fr 150px;column-gap:28px;align-items:center}
.rb-page.t-signature .rb-hd h1,.rb-page.t-signature .rb-hd .rb-ti,.rb-page.t-signature .rb-hd .rb-ct{grid-column:1}
.rb-page.t-signature .rb-hd h1{color:#fff;font-weight:600;font-size:2.5em;letter-spacing:.04em;text-transform:uppercase}
.rb-page.t-signature .rb-hd .rb-ti{color:#c9a24b;text-transform:uppercase;letter-spacing:.28em;font-size:.82em;font-weight:600;margin-top:.5em}
.rb-page.t-signature .rb-hd .rb-ct{color:#c5cbd6;margin-top:.9em;padding-top:.7em;border-top:1px solid rgba(255,255,255,.22)}
.rb-page.t-signature .rb-av{display:flex;grid-column:2;grid-row:1/3;justify-self:center;width:112px;height:112px;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;box-shadow:0 0 0 5px color-mix(in srgb,var(--ac) 22%,#0b0f17),0 0 0 7px #c9a24b;align-items:center;justify-content:center;font:600 36px var(--hf)}
.rb-page.t-signature .rb-sig{display:block;grid-column:2;grid-row:3;justify-self:center;margin-top:16px;font:500 1.9em var(--font-caveat),'Caveat','Segoe Script','Brush Script MT',cursive;color:#e8d9a8;transform:rotate(-4deg);border-bottom:1px solid rgba(201,162,75,.7);padding:0 8px 2px;white-space:nowrap}
.rb-page.t-signature .rb-side{width:232px;background:#f6f3ec;border-right:1px solid #e4dcc9}
.rb-page.t-signature .rb-side .rb-it{border:0;padding:0}
.rb-page.t-signature .rb-tg{background:#fff;border:1px solid #d9cfb8}
.rb-page.t-signature h3.rb-sh{border:0;color:color-mix(in srgb,var(--ac) 22%,#0b0f17);text-transform:uppercase;letter-spacing:.2em;font-size:.82em;padding:0;margin-bottom:.7em}
.rb-page.t-signature h3.rb-sh::after{content:"";display:block;width:34px;height:3px;background:#c9a24b;margin-top:.4em}
.rb-page.t-signature .rb-main .rb-it{border-left:2px solid #e1d6bc;padding-left:16px;position:relative}
.rb-page.t-signature .rb-main .rb-row{position:relative}
.rb-page.t-signature .rb-main .rb-row::before{content:"";position:absolute;left:-21px;top:.38em;width:8px;height:8px;border-radius:50%;background:var(--ac);box-shadow:0 0 0 3px #fff,0 0 0 4px #c9a24b}
.rb-page.t-signature .rb-dt{color:var(--ac);font-weight:600}
.rb-page.t-signature .rb-sub{font-style:italic}
.rb-page .rb-meta{display:none}
.rb-page.t-concordance .rb-blk.rb-hd{position:relative;border-bottom:3px solid #111;padding-bottom:14px;margin-bottom:var(--sg)}
.rb-page.t-concordance h1{font:800 2.8em var(--hf);letter-spacing:-.03em;line-height:1}
.rb-page.t-concordance .rb-ti{color:var(--ac);font-weight:700;text-transform:uppercase;letter-spacing:.18em;font-size:.8em;margin-top:.7em}
.rb-page.t-concordance .rb-ct{color:#333;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.78em}
.rb-page.t-concordance .rb-meta{display:block;position:absolute;right:0;top:4px;font:600 .68em ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;border:1px solid #111;padding:3px 8px;color:#111}
.rb-page.t-concordance h3.rb-sh{border:0;color:#111;font:700 .78em ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:.2em;display:flex;align-items:center;gap:10px}
.rb-page.t-concordance h3.rb-sh::after{content:"";flex:1;border-top:1px solid #111}
.rb-page.t-concordance .rb-it.rb-nb{padding-left:58px;position:relative}
.rb-page.t-concordance .rb-it .rb-nm{position:absolute;left:0;top:-.08em;font:800 2.1em var(--hf);font-style:normal;color:var(--ac);line-height:1;letter-spacing:-.04em}
.rb-page.t-concordance .rb-dt{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.82em;color:#333}
.rb-page.t-concordance .rb-mx{display:grid;align-items:center;padding:3px 0;border-bottom:1px solid #e6e8ec}
.rb-page.t-concordance .rb-mx>*{grid-row:1}
.rb-page.t-concordance .rb-mx span{grid-column:1;font-size:.92em;min-width:0;overflow-wrap:anywhere;padding-right:6px}
.rb-page.t-concordance .rb-mx i{justify-self:center;width:8px;height:8px;border-radius:50%;background:#dfe3e9}
.rb-page.t-concordance .rb-mx i.on{width:12px;height:12px;background:var(--ac)}
.rb-page.t-concordance .rb-mx .rb-ln{align-self:center;height:2px;margin:0 12px;background:var(--ac);opacity:.35}
.rb-page.t-concordance .rb-mx em{font-style:normal;text-align:right;font-weight:700;color:var(--ac);font-size:.85em}
.rb-page.t-concordance .rb-mx.rb-mh{border-bottom:2px solid #111}
.rb-page.t-concordance .rb-mx.rb-mh span{font:600 .72em ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:.14em;color:#555}
.rb-page.t-concordance .rb-mx.rb-mh i{width:auto;height:auto;background:none;border-radius:0;font:600 .72em ui-monospace,Menlo,Consolas,monospace;color:#555}
.rb-page.t-concordance .rb-mx.rb-mh em{color:#555}
.rb-page .rb-kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px}
.rb-page .rb-k{border-left:3px solid var(--ac);padding:2px 0 2px 10px}
.rb-page .rb-k b{display:block;font:700 1.9em var(--hf);color:var(--ac);line-height:1.05}
.rb-page .rb-k span{display:block;font-weight:600;font-size:.9em}
.rb-page .rb-k em{display:block;font-style:normal;font-size:.8em;opacity:.7}
.rb-page .rb-rfs{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px 18px}
.rb-page .rb-rf b{display:block}
.rb-page .rb-rf>span{display:block;opacity:.8}
.rb-page .rb-rf em{display:block;font-style:normal;font-size:.88em;color:var(--ac);overflow-wrap:anywhere}
.rb-page .rb-rf p{margin:.2em 0 0;font-size:.88em;opacity:.7}
.rb-page.t-obsidian .rb-k b,.rb-page.t-obsidian .rb-rf em{color:color-mix(in srgb,var(--ac) 55%,#fff)}
.rb-page.t-dark .rb-side .rb-k b,.rb-page.t-dark .rb-side .rb-rf em{color:#fff}
.rb-page.t-concordance .rb-kp,.rb-page.t-concordance .rb-rfs{padding-left:58px}
`;

const RESUME_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..700;1,400..700&family=Fraunces:opsz,wght@9..144,300..800&family=Lato:wght@300;400;700;900&family=Lora:wght@400;600;700&family=Manrope:wght@200..800&family=Merriweather:wght@400;700&family=Montserrat:wght@400..700&family=Open+Sans:wght@400..700&family=Outfit:wght@400..700&family=Playfair+Display:wght@400..700&family=Plus+Jakarta+Sans:wght@400..700&family=Poppins:wght@300;400;500;600;700&family=Raleway:wght@400..700&family=Roboto:wght@400;500;700&family=Rubik:wght@400..700&family=Source+Sans+3:wght@400..700&family=Source+Serif+4:ital,wght@0,400..700;1,400..700&family=Space+Grotesk:wght@400..700&display=swap';

export const UnifiedResumeTemplate: React.FC<UnifiedResumeTemplateProps> = ({ data }) => {
  React.useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById('rb-resume-fonts')) return;
    const link = document.createElement('link');
    link.id = 'rb-resume-fonts';
    link.rel = 'stylesheet';
    link.href = RESUME_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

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

  const pageVars = React.useMemo(
    () =>
      ({
        '--ac': themeColor,
        '--hf': hf,
        '--bf': bf,
        '--fs': `${fs}px`,
        '--lh': String(lh),
        '--pm': `${pm}px`,
        '--sg': `${sg}px`,
        '--ig': `${ig}px`,
        '--ct': isTopHeader && isPage1 ? '24px' : `${pm}px`,
      }) as React.CSSProperties,
    [themeColor, hf, bf, fs, lh, pm, sg, ig, isTopHeader, isPage1]
  );

  const initials = React.useMemo(
    () =>
      (personalInfo?.fullName || 'AM')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('') || 'AM',
    [personalInfo?.fullName]
  );

  const contactItems = React.useMemo(
    () =>
      [
        personalInfo?.email,
        personalInfo?.phone,
        personalInfo?.location,
        personalInfo?.website?.replace(/^https?:\/\//, ''),
        personalInfo?.linkedin?.replace(/^https?:\/\//, ''),
        personalInfo?.github?.replace(/^https?:\/\//, ''),
      ].filter(Boolean) as string[],
    [
      personalInfo?.email,
      personalInfo?.phone,
      personalInfo?.location,
      personalInfo?.website,
      personalInfo?.linkedin,
      personalInfo?.github,
    ]
  );

  const ctxRoles = React.useContext(ConcordanceRolesContext);
  const isPreviewHeading = React.useContext(ResumePreviewHeadingContext);
  const indexedRoles = React.useMemo(
    () => ctxRoles ?? buildConcordanceRoles(data),
    [ctxRoles, data]
  );

  const skillHitsRole = (skill: string, roleText: string): boolean => {
    const words = skill.toLowerCase().split(/[^\p{L}\p{N}+#.]+/u).filter(Boolean);
    return words.length > 0 && words.every((w) => roleText.includes(w.length >= 7 ? w.slice(0, w.length - 3) : w));
  };

  let concordIndex = 0;

  const renderHeaderBlock = () => (
    <div data-ghost-header="true" className="rb-blk e rb-hd">
      <div className="rb-av">{initials}</div>
      {isPreviewHeading ? (
        <div className="rb-h1" role="presentation">
          {personalInfo?.fullName || 'Your Name'}
        </div>
      ) : (
        <h1>{personalInfo?.fullName || 'Your Name'}</h1>
      )}
      {personalInfo?.jobTitle && (
        <div data-ghost-role="true" className="rb-ti">
          {personalInfo.jobTitle}
        </div>
      )}
      {contactItems.length > 0 && (
        <div className="rb-ct">
          {contactItems.map((c, i) => (
            <React.Fragment key={i}>
              {i > 0 && (['split', 'exec'].includes(tpl) ? <br /> : ' · ')}
              <span>{c}</span>
            </React.Fragment>
          ))}
        </div>
      )}
      <div className="rb-sig" aria-hidden="true">{personalInfo?.fullName || 'Your Name'}</div>
      {tpl === 'concordance' && (
        <div className="rb-meta" aria-hidden="true">
          {String(indexedRoles.length).padStart(2, '0')} roles indexed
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
              {experience.map((exp) => {
                const isNb = tpl === 'concordance' && concordIndex < 8;
                const nb = isNb ? String(++concordIndex).padStart(2, '0') : null;
                return (
                <div key={exp.id} data-ghost-item={exp.id} className={`rb-it${nb ? ' rb-nb' : ''} break-inside-avoid`}>
                  {nb && <i className="rb-nm" aria-hidden="true">{nb}</i>}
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
                );
              })}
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
                    {(edu.school || edu.location || edu.gpa) && (() => {
                      const eduScore = formatEducationScore(edu.gpa, edu.gpaLabel);
                      return (
                        <div className="rb-sub">
                          {edu.school && <span>{edu.school}</span>}
                          {edu.school && edu.location ? ', ' : ''}
                          {edu.location && <span>{edu.location}</span>}
                          {(edu.school || edu.location) && eduScore.value ? ' · ' : ''}
                          {eduScore.value && (
                            <>
                              {eduScore.prefix}
                              <span>{eduScore.value}</span>
                            </>
                          )}
                        </div>
                      );
                    })()}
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
              {projects.map((proj) => {
                const isNb = tpl === 'concordance' && concordIndex < 8;
                const nb = isNb ? String(++concordIndex).padStart(2, '0') : null;
                return (
                <div key={proj.id} data-ghost-item={proj.id} className={`rb-it${nb ? ' rb-nb' : ''} break-inside-avoid`}>
                  {nb && <i className="rb-nm" aria-hidden="true">{nb}</i>}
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
                );
              })}
            </div>
          </div>
        );

      case 'skills': {
        const activeSkills = (skills || []).filter((c) => c.enabled !== false && (c.items || []).length > 0);
        if (activeSkills.length === 0) return null;
        const skillStyle = data.skillsConfig?.levelStyle || (tpl === 'concordance' ? 'dots' : isMeter ? 'bar' : 'text');
        if (tpl === 'concordance' && skillStyle === 'dots') {
          const useRoleMatrix = !data.skillsConfig?.levelStyle && indexedRoles.length > 0;
          if (useRoleMatrix) {
            const nRoles = indexedRoles.length;
            const colsStyle: React.CSSProperties = {
              gridTemplateColumns: `minmax(0,1fr) repeat(${nRoles},24px) 34px`,
            };
            const allSkills = activeSkills.flatMap((cat) =>
              (cat.items || []).map((skill, sIdx) => ({ catId: cat.id || 'sk', skill, sIdx }))
            );
            return (
              <div key="skills" data-ghost-section="skills" className="rb-blk e">
                {renderSectionTitle(SECTION_TITLES.skills || 'Skills')}
                <div data-ghost-item={activeSkills[0]?.id || 'skills-matrix'}>
                  <ConcordanceMatrixHeader label="Skill" columnCount={nRoles} style={colsStyle} />
                  {allSkills.map(({ catId, skill, sIdx }, rowIdx) => {
                    const hits = indexedRoles.map((r) => skillHitsRole(skill, r));
                    const first = hits.indexOf(true);
                    const last = hits.lastIndexOf(true);
                    const count = hits.filter(Boolean).length;
                    return (
                      <div key={`${catId}-${sIdx}-${rowIdx}`} data-ghost-bullet={sIdx} className="rb-mx" style={colsStyle}>
                        <span>{skill}</span>
                        {first >= 0 && (
                          <b className="rb-ln" style={{ gridColumn: `${first + 2} / ${last + 3}` }} />
                        )}
                        {hits.map((v, i) => (
                          <i key={i} className={v ? 'on' : undefined} style={{ gridColumn: i + 2 }} />
                        ))}
                        <em style={{ gridColumn: nRoles + 2 }}>{count || ''}</em>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          }
          return (
            <div key="skills" data-ghost-section="skills" className="rb-blk e">
              {renderSectionTitle(SECTION_TITLES.skills || 'Skills')}
              <div>
                <ConcordanceMatrixHeader label="Skill" />
                {activeSkills.map((cat: SkillCategory, idx: number) => (
                  <div key={cat.id || idx} data-ghost-item={cat.id || `skills-${idx}`} className="rb-it break-inside-avoid">
                    {cat.category && data.skillsConfig?.enableGrouping !== false && (
                      <div className="rb-sub font-semibold mt-1 mb-0.5">{cat.category}</div>
                    )}
                    {(cat.items || []).map((skill, sIdx) => (
                      <ConcordanceDotRow
                        key={sIdx}
                        name={skill}
                        filled={getLevelDots(cat.levels?.[skill])}
                        ghostBulletIdx={sIdx}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        }
        return (
          <div key="skills" data-ghost-section="skills" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.skills || 'Skills')}
            <div>
              {activeSkills.map((cat: SkillCategory, idx: number) => (
                <div key={cat.id || idx} data-ghost-item={cat.id || `skills-${idx}`} className="rb-it break-inside-avoid">
                  {cat.category && data.skillsConfig?.enableGrouping !== false && (
                    <div className="rb-sub font-semibold mb-1">{cat.category}</div>
                  )}
                  {skillStyle === 'bar' ? (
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
                  ) : skillStyle === 'dots' ? (
                    <div>
                      {(cat.items || []).map((skill, sIdx) => {
                        const filled = getLevelDots(cat.levels?.[skill]);
                        return (
                          <div key={sIdx} data-ghost-bullet={sIdx} className="rb-mtd">
                            <span>{skill}</span>
                            <span className="rb-dot-row" aria-label={`${filled} of 5`}>
                              {[1, 2, 3, 4, 5].map((n) => (
                                <i key={n} className={n <= filled ? 'on' : undefined} />
                              ))}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      {(cat.items || []).map((skill, sIdx) => {
                        const lvl = data.skillsConfig?.showLevels ? cat.levels?.[skill] : undefined;
                        return (
                          <span key={sIdx} data-ghost-bullet={sIdx} className="rb-tg">
                            {lvl ? `${skill} · ${lvl}` : skill}
                          </span>
                        );
                      })}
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

      case 'languages': {
        if (!languages || languages.length === 0) return null;
        const langStyle = data.languagesConfig?.levelStyle || (isMeter ? 'bar' : 'text');
        if (tpl === 'concordance' && langStyle === 'dots') {
          return (
            <div key="languages" data-ghost-section="languages" className="rb-blk e">
              {renderSectionTitle(SECTION_TITLES.languages || 'Languages')}
              <div>
                <ConcordanceMatrixHeader label="Language" />
                {languages.map((lang, idx) => (
                  <ConcordanceDotRow
                    key={lang.id || idx}
                    name={lang.language}
                    filled={getLevelDots(lang.proficiency)}
                    ghostItemId={lang.id || `languages-${idx}`}
                    className="break-inside-avoid"
                  />
                ))}
              </div>
            </div>
          );
        }
        return (
          <div key="languages" data-ghost-section="languages" className="rb-blk e">
            {renderSectionTitle(SECTION_TITLES.languages || 'Languages')}
            <div>
              {languages.map((lang, idx) => (
                <div key={lang.id || idx} data-ghost-item={lang.id || `languages-${idx}`} className="rb-it break-inside-avoid">
                  {langStyle === 'bar' ? (
                    <div className="rb-mt">
                      <span>{lang.language}</span>
                      <i style={{ '--l': `${getLevelPercent(lang.proficiency)}%` } as React.CSSProperties} />
                    </div>
                  ) : langStyle === 'dots' ? (
                    <div className="rb-mtd">
                      <span>{lang.language}</span>
                      <span className="rb-dot-row" aria-label={`${getLevelDots(lang.proficiency)} of 5`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <i key={n} className={n <= getLevelDots(lang.proficiency) ? 'on' : undefined} />
                        ))}
                      </span>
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
      }

      case 'customSections': {
        const customSecs = data.customSections || [];
        if (customSecs.length === 0) return null;
        return (
          <React.Fragment key="customSections">
            {customSecs.map((sec) => (
              <div
                key={sec.id}
                data-ghost-section="customSections"
                data-custom-section-id={sec.id}
                className="rb-blk e"
              >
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
        <style dangerouslySetInnerHTML={{ __html: UNIFIED_CSS.replace(/(^|[\s,])h1(?=\b)/gm, '$1:is(h1,.rb-h1)') }} />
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

  return (
    <div
      className={`rb-page t-${tpl}${isTwoCol ? ' two' : ''}${isTopHeader ? ' hdt' : ''}`}
      style={pageVars}
    >
      <style dangerouslySetInnerHTML={{ __html: UNIFIED_CSS.replace(/(^|[\s,])h1(?=\b)/gm, '$1:is(h1,.rb-h1)') }} />
      {isTopHeader && isPage1 && <div className="rb-top">{renderHeaderBlock()}</div>}
      <div className="rb-cols">
        <div data-ghost-col="sidebar" className="rb-side">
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
