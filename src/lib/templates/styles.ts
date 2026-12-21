/**
 * @fileoverview Template Typography, Palettes & Style Defaults
 * @description Color palettes, curated font selections, signature fonts,
 * line height options, and baseline geometry configurations for the 21 unified templates.
 */

import { FontFamily, FontWeight, LineHeightOption, TemplateId } from '@/types/resume';
import { TEMPLATES } from './definitions';
import { getTemplateDefaultSkillsGrouping } from './skills-sanitizer';

export const COLOR_PALETTES = [
  { name: 'Cobalt Blue', value: '#1a73e8' },
  { name: 'Teal Slate', value: '#0b7a75' },
  { name: 'Forest Green', value: '#2e7d32' },
  { name: 'Warm Terracotta', value: '#c2410c' },
  { name: 'Crimson', value: '#b3261c' },
  { name: 'Royal Purple', value: '#6750a4' },
  { name: 'Slate Charcoal', value: '#37474f' },
  { name: 'Classic Black', value: '#000000' },
];

export const FONT_OPTIONS: { id: FontFamily; name: string; className: string }[] = [
  { id: 'roboto', name: 'Roboto', className: 'font-roboto' },
  { id: 'inter', name: 'Inter', className: 'font-inter' },
  { id: 'opensans', name: 'Open Sans', className: 'font-opensans' },
  { id: 'sourcesans', name: 'Source Sans 3', className: 'font-sourcesans' },
  { id: 'lora', name: 'Lora', className: 'font-lora' },
  { id: 'merriweather', name: 'Merriweather', className: 'font-merriweather' },
  { id: 'poppins', name: 'Poppins', className: 'font-poppins' },
  { id: 'montserrat', name: 'Montserrat', className: 'font-montserrat' },
  { id: 'lato', name: 'Lato', className: 'font-lato' },
  { id: 'raleway', name: 'Raleway', className: 'font-raleway' },
  { id: 'rubik', name: 'Rubik', className: 'font-rubik' },
  { id: 'garamond', name: 'EB Garamond', className: 'font-garamond' },
  { id: 'playfair', name: 'Playfair Display', className: 'font-playfair' },
  { id: 'outfit', name: 'Outfit', className: 'font-outfit' },
  { id: 'jakarta', name: 'Plus Jakarta Sans', className: 'font-jakarta' },
  { id: 'manrope', name: 'Manrope', className: 'font-manrope' },
  { id: 'space_grotesk', name: 'Space Grotesk', className: 'font-spacegrotesk' },
  { id: 'fraunces', name: 'Fraunces', className: 'font-fraunces' },
  { id: 'dm_serif', name: 'DM Serif Display', className: 'font-dmserif' },
  { id: 'times', name: 'Times New Roman', className: 'font-times' },
];

export const getTemplateSignatureFont = (templateId: TemplateId | string): FontFamily => {
  const template = TEMPLATES.find((t) => t.id === templateId);
  return template?.fontFamily || 'roboto';
};

export const LINE_HEIGHT_OPTIONS: {
  id: LineHeightOption;
  name: string;
  sub: string;
  multiplier: number;
  className: string;
}[] = [
  { id: 'tight', name: 'Tight', sub: '1.25', multiplier: 1.25, className: 'leading-snug' },
  { id: 'normal', name: 'Normal', sub: '1.45', multiplier: 1.45, className: 'leading-normal' },
  { id: 'relaxed', name: 'Relaxed', sub: '1.7', multiplier: 1.7, className: 'leading-relaxed' },
];

export const getEffectiveLineHeight = (data?: {
  lineHeight?: LineHeightOption;
  spacing?: 'compact' | 'normal' | 'relaxed';
}): LineHeightOption => {
  if (data?.lineHeight) return data.lineHeight;
  if (data?.spacing === 'compact') return 'tight';
  if (data?.spacing === 'relaxed') return 'relaxed';
  return 'normal';
};

export const getEffectiveTypographyDefaults = (templateId: TemplateId | string) => {
  const signatureFont = getTemplateSignatureFont(templateId);
  const isSerifHeading = ['classic', 'elegant', 'exec', 'duo', 'monogram', 'ribbon', 'stamp'].includes(templateId);
  const headingFont: FontFamily = signatureFont || 'inter';
  const bodyFont: FontFamily =
    templateId === 'stamp'
      ? 'sourcesans'
      : isSerifHeading
        ? 'roboto'
        : (signatureFont || 'roboto');

  return {
    headingFont,
    headingSize: 32,
    headingWeight: 'bold' as FontWeight,
    roleFont: bodyFont,
    roleSize: 15,
    roleWeight: 'semibold' as FontWeight,
    sectionFont: headingFont,
    sectionSize: 13.5,
    sectionWeight: 'bold' as FontWeight,
    bodyFont,
    bodySize: 14,
    bodyWeight: 'normal' as FontWeight,
    lineHeight: 1.45,
  };
};

export const isLegacyDummySizes = (sizes?: {
  primaryHeading?: number;
  secondaryHeading?: number;
  sectionTitle?: number;
  body?: number;
}): boolean => {
  if (!sizes) return false;
  return (
    sizes.primaryHeading === 24 &&
    sizes.secondaryHeading === 16 &&
    sizes.sectionTitle === 14 &&
    sizes.body === 10
  );
};

export const getTemplateDefaults = (templateId: TemplateId | string) => {
  const template = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
  const themeColor = template?.accentColor || '#1a73e8';
  const fontFamily: FontFamily = template?.fontFamily || getTemplateSignatureFont(templateId);
  const enableGrouping = getTemplateDefaultSkillsGrouping(templateId);
  const eff = getEffectiveTypographyDefaults(templateId);

  return {
    themeColor,
    fontFamily: eff.headingFont || fontFamily,
    skillsConfig: {
      enableGrouping,
      showLevels: !enableGrouping,
    },
    typography: {
      primaryFont: eff.bodyFont || fontFamily,
      headingFont: eff.headingFont,
      roleFont: eff.roleFont,
      sectionFont: eff.sectionFont,
      bodyFont: eff.bodyFont,
      lineHeight: eff.lineHeight,
      sizes: {
        primaryHeading: eff.headingSize,
        secondaryHeading: eff.roleSize,
        sectionTitle: eff.sectionSize,
        body: eff.bodySize,
      },
      weights: {
        primaryHeading: eff.headingWeight,
        secondaryHeading: eff.roleWeight,
        sectionTitle: eff.sectionWeight,
        body: eff.bodyWeight,
      },
    },
    layout: {
      format: 'A4',
      margins: {
        topBottom: 0.5,
        leftRight: 0.5,
      },
      spacing: {
        betweenSections: templateId === 'ats' ? 14 : 18,
        betweenTitlesContent: templateId === 'ats' ? 8 : 10,
        betweenBlocks: templateId === 'ats' ? 8 : 10,
        insideBlock: 4,
      },
      dateFormat: 'Short Name (Jan YYYY)',
    },
  } as any;
};
