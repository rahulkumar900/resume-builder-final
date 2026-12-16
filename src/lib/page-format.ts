export type PageFormat = 'A4' | 'Letter' | 'Legal';

export interface PageFormatConfig {
  id: PageFormat;
  label: string;
  sublabel: string;
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
  cssPageSize: string;
}

export const PAGE_FORMATS: Record<PageFormat, PageFormatConfig> = {
  A4: {
    id: 'A4',
    label: 'A4',
    sublabel: '210 × 297 mm · International',
    widthMm: 210,
    heightMm: 297,
    widthPx: 793.7,
    heightPx: 1122.5,
    cssPageSize: 'A4 portrait',
  },
  Letter: {
    id: 'Letter',
    label: 'US Letter',
    sublabel: '8.5 × 11 in · US / Canada',
    widthMm: 215.9,
    heightMm: 279.4,
    widthPx: 816.0,
    heightPx: 1056.0,
    cssPageSize: 'letter portrait',
  },
  Legal: {
    id: 'Legal',
    label: 'US Legal',
    sublabel: '8.5 × 14 in · US Legal',
    widthMm: 215.9,
    heightMm: 355.6,
    widthPx: 816.0,
    heightPx: 1344.0,
    cssPageSize: 'legal portrait',
  },
};

export function getPageFormatConfig(format?: string | null): PageFormatConfig {
  if (format === 'Letter') return PAGE_FORMATS.Letter;
  if (format === 'Legal') return PAGE_FORMATS.Legal;
  return PAGE_FORMATS.A4;
}
