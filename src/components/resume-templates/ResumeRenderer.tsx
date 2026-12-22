'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { ResumeData } from '@/types/resume';
import { paginateResume } from '@/lib/pagination';
import { GhostDOMMeasurer } from '@/components/common/GhostDOMMeasurer';
import { paginateWithMeasuredDOM, DOMResumeMetrics } from '@/lib/ghost-dom-measurer';
import { getPageFormatConfig } from '@/lib/page-format';
import { getTemplateComponent } from '@/lib/templates/registry';
import { ConcordanceRolesContext, buildConcordanceRoles } from '@/components/resume-templates/UnifiedResumeTemplate';
import { getTemplateSignatureFont, sanitizeSkillsForRender } from '@/lib/templates';
import { applyCanvasPlaceholders } from '@/components/builder/CanvasFieldMatcher';
import { cn } from '@/lib/utils';

interface ResumeRendererProps {
  data: ResumeData;
  scale?: number;
  className?: string;
  isPrint?: boolean;
  activePage?: number;
  disableGhostDOM?: boolean;
  showPlaceholders?: boolean;
  onPageCountChange?: (count: number) => void;
}

export const ResumeRenderer = React.forwardRef<HTMLDivElement, ResumeRendererProps>(
  ({ data, scale = 1, className, isPrint = false, activePage, disableGhostDOM = false, showPlaceholders = false, onPageCountChange }, ref) => {
    const effectiveData = React.useMemo(
      () => (!isPrint && showPlaceholders ? applyCanvasPlaceholders(data) : data),
      [data, isPrint, showPlaceholders]
    );

    // Sanitize skills: filter disabled groups, apply level formats and grouping options
    const sanitizedBaseData = React.useMemo(() => sanitizeSkillsForRender(effectiveData), [effectiveData]);

    // Auto "Fit to One Page" scale state (1.0 down to 0.60)
    const [fitScale, setFitScale] = useState(1);

    const sanitizedData = React.useMemo(() => {
      if (!sanitizedBaseData.layout?.fitToOnePage || fitScale >= 1) {
        return sanitizedBaseData;
      }
      const prevTypo = sanitizedBaseData.typography || {};
      const prevSizes = prevTypo.sizes || {};
      const prevLayout = sanitizedBaseData.layout || {};
      const prevMargins = prevLayout.margins || {};
      const prevSpacing = prevLayout.spacing || {};
      return {
        ...sanitizedBaseData,
        typography: {
          ...prevTypo,
          lineHeight: Math.max(1.15, Number(((prevTypo.lineHeight ?? 1.45) * (0.8 + 0.2 * fitScale)).toFixed(2))),
          sizes: {
            ...prevSizes,
            primaryHeading: Math.max(18, Number(((prevSizes.primaryHeading ?? 28) * fitScale).toFixed(1))),
            secondaryHeading: Math.max(10.5, Number(((prevSizes.secondaryHeading ?? 14) * fitScale).toFixed(1))),
            sectionTitle: Math.max(11, Number(((prevSizes.sectionTitle ?? 16) * fitScale).toFixed(1))),
            body: Math.max(9.5, Number(((prevSizes.body ?? 13.5) * fitScale).toFixed(1))),
          },
        },
        layout: {
          ...prevLayout,
          margins: {
            ...prevMargins,
            topBottom: Math.max(0.22, Number(((prevMargins.topBottom ?? 0.5) * (0.6 + 0.4 * fitScale)).toFixed(2))),
            leftRight: Math.max(0.25, Number(((prevMargins.leftRight ?? 0.5) * (0.65 + 0.35 * fitScale)).toFixed(2))),
          },
          spacing: {
            ...prevSpacing,
            betweenSections: Math.max(6, Math.round((prevSpacing.betweenSections ?? 18) * fitScale)),
            betweenBlocks: Math.max(3, Math.round((prevSpacing.betweenBlocks ?? 10) * fitScale)),
          },
        },
      };
    }, [sanitizedBaseData, fitScale]);

    const concordanceRoles = React.useMemo(
      () => (sanitizedData.templateId === 'concordance' ? buildConcordanceRoles(sanitizedData) : null),
      [sanitizedData]
    );

    // Initial analytical pass (SSR safe & zero flash, memoized)
    const analyticalPages = React.useMemo(() => paginateResume(sanitizedData), [sanitizedData]);

    // Measured DOM pagination state
    const [domPages, setDomPages] = useState<ResumeData[] | null>(null);

    // Reset fitScale when base data changes
    useEffect(() => {
      setFitScale(1);
    }, [sanitizedBaseData]);

    // Clear stale DOM-measured pages whenever scaled input data or placeholder mode changes
    useEffect(() => {
      setDomPages(null);
    }, [sanitizedData]);

    const handleMeasured = useCallback((metrics: DOMResumeMetrics) => {
      try {
        const measured = paginateWithMeasuredDOM(sanitizedData, metrics);
        if (measured && measured.length > 0) {
          if (sanitizedData.layout?.fitToOnePage && measured.length > 1 && fitScale > 0.62) {
            const pageHeightPx = getPageFormatConfig(sanitizedData.layout?.format).heightPx;
            const availMain = Math.max(400, pageHeightPx - metrics.paddingVertical - (metrics.headerHeightMainPage1 ?? metrics.headerHeightPage1) - 20);
            const mainColH = metrics.columns.main?.totalHeight || metrics.columns.single?.totalHeight || 0;
            const sideColH = metrics.columns.sidebar?.totalHeight || 0;
            const availSide = Math.max(400, pageHeightPx - metrics.paddingVertical - (metrics.headerHeightSidebarPage1 ?? metrics.headerHeightPage1) - 20);
            const ratioMain = mainColH > availMain ? Math.sqrt(availMain / mainColH) : 1;
            const ratioSide = sideColH > availSide ? Math.sqrt(availSide / sideColH) : 1;
            const estScale = Number((fitScale * Math.min(ratioMain, ratioSide)).toFixed(2));
            const nextScale = Math.max(0.60, Math.min(Number((fitScale - 0.06).toFixed(2)), estScale));
            setFitScale(nextScale);
          }
          setDomPages(measured);
        }
      } catch (err) {
        console.warn('Ghost DOM pagination fallback to analytical:', err);
      }
    }, [sanitizedData, fitScale]);

    // Use DOM-measured pages if available, otherwise fallback to analytical
    const pages = domPages || analyticalPages;

    useEffect(() => {
      onPageCountChange?.(pages.length);
    }, [pages.length, onPageCountChange]);

    // If activePage is set (and not printing), display only that single page for paginated viewer
    const displayPages =
      !isPrint && activePage && activePage >= 1 && activePage <= pages.length
        ? pages.filter((_, idx) => idx + 1 === activePage)
        : pages;

    const formatConfig = getPageFormatConfig(data.layout?.format);

    const renderPageContent = (pageData: ResumeData) => {
      const TemplateComponent = getTemplateComponent(pageData.templateId);
      return <TemplateComponent data={pageData} />;
    };

    const getFontFamilyClass = () => {
      const signatureFont = getTemplateSignatureFont(data.templateId);
      const activeFont =
        data.typography?.primaryFont ||
        (data.fontFamily && data.fontFamily !== 'inter' ? data.fontFamily : signatureFont || data.fontFamily || 'inter');

      switch (activeFont) {
        case 'roboto':
          return 'font-roboto font-sans';
        case 'sourcesans':
          return 'font-sourcesans font-sans';
        case 'poppins':
          return 'font-poppins font-sans';
        case 'montserrat':
          return 'font-montserrat font-sans';
        case 'lato':
          return 'font-lato font-sans';
        case 'raleway':
          return 'font-raleway font-sans';
        case 'rubik':
          return 'font-rubik font-sans';
        case 'opensans':
          return 'font-opensans font-sans';
        case 'times':
          return 'font-times font-serif';
        case 'garamond':
          return 'font-garamond font-serif';
        case 'playfair':
          return 'font-playfair font-serif';
        case 'merriweather':
          return 'font-merriweather font-serif';
        case 'outfit':
          return 'font-outfit font-sans';
        case 'jakarta':
          return 'font-jakarta font-sans';
        case 'manrope':
          return 'font-manrope font-sans';
        case 'space_grotesk':
          return 'font-spacegrotesk font-sans';
        case 'fraunces':
          return 'font-fraunces font-serif';
        case 'dm_serif':
          return 'font-dmserif font-serif';
        case 'inter':
        default:
          return 'font-inter font-sans';
      }
    };

    return (
      <div
        ref={ref}
        id="a4-resume-document"
        data-pagination-ready="true"
        data-measured-ready={domPages !== null ? 'true' : 'false'}
        data-total-pages={pages.length}
        data-fit-scale={fitScale < 1 ? fitScale : undefined}
        style={{ counterReset: 'rbsec' }}
        className={cn(
          'flex flex-col items-center select-text',
          !isPrint && pages.length > 1 && 'gap-8',
          getFontFamilyClass(),
          className
        )}
      >
        {/* Global Page Break Avoidance & Strict Page Print Rules */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @page {
                size: ${formatConfig.cssPageSize};
                margin: 0;
              }
              .break-inside-avoid {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              .break-after-avoid {
                break-after: avoid !important;
                page-break-after: avoid !important;
              }
              @media print {
                html, body {
                  margin: 0 !important;
                  padding: 0 !important;
                  background: white !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                #a4-resume-document {
                  display: block !important;
                  width: ${formatConfig.widthMm}mm !important;
                  margin: 0 auto !important;
                  padding: 0 !important;
                }
                .break-inside-avoid {
                  break-inside: avoid !important;
                  page-break-inside: avoid !important;
                }
                .a4-page-sheet {
                  display: block !important;
                  width: ${formatConfig.widthMm}mm !important;
                  height: ${formatConfig.heightMm}mm !important;
                  max-height: ${formatConfig.heightMm}mm !important;
                  overflow: hidden !important;
                  box-sizing: border-box !important;
                  break-after: page !important;
                  page-break-after: always !important;
                  margin: 0 !important;
                  box-shadow: none !important;
                  border: none !important;
                }
                .a4-page-sheet:last-child {
                  break-after: auto !important;
                  page-break-after: auto !important;
                }
                [data-ghost-measurer] {
                  display: none !important;
                }
              }
            `,
          }}
        />

        <ConcordanceRolesContext.Provider value={concordanceRoles}>
        {displayPages.map((pageData, idx) => {
          const currentPageNum = pageData.pageNumber || idx + 1;
          const totalPageNum = pageData.totalPages || pages.length;

          return (
            <div
              key={pageData.pageNumber || idx}
              data-sheet-page={currentPageNum}
              className={cn(
                'a4-page-sheet relative bg-white transition-all duration-200 overflow-hidden box-border',
                !isPrint &&
                  'shadow-[0_12px_36px_-6px_rgba(15,23,42,0.12),0_4px_14px_-2px_rgba(15,23,42,0.05)] rounded-[2px] ring-1 ring-slate-200/80 print:shadow-none print:ring-0'
              )}
              style={{
                width: `${formatConfig.widthMm}mm`,
                height: `${formatConfig.heightMm}mm`,
                maxHeight: `${formatConfig.heightMm}mm`,
                boxSizing: 'border-box',
              }}
            >
              {renderPageContent(pageData)}
            </div>
          );
        })}
        </ConcordanceRolesContext.Provider>

        {/* Ghost DOM Measurer (Invisible, measures true rendered heights, disabled for preview cards) */}
        {!disableGhostDOM && <GhostDOMMeasurer data={sanitizedData} onMeasured={handleMeasured} />}
      </div>
    );
  }
);

ResumeRenderer.displayName = 'ResumeRenderer';
