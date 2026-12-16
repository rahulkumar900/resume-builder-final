'use client';

import React, { useRef, useLayoutEffect, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ResumeData } from '@/types/resume';
import { measureGhostDOM, DOMResumeMetrics } from '@/lib/ghost-dom-measurer';
import { TEMPLATE_COLUMN_CONTRACTS, getDefaultSectionOrder, getEffectiveSectionOrder, getResolvedTemplateSectionOrder, getTemplateSignatureFont } from '@/lib/templates';
import { getTemplateComponent } from '@/lib/templates/registry';
import { getPageFormatConfig } from '@/lib/page-format';
import { cn } from '@/lib/utils';

// SSR-safe layout effect
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface GhostDOMMeasurerProps {
  data: ResumeData;
  onMeasured: (metrics: DOMResumeMetrics) => void;

}

export const GhostDOMMeasurer: React.FC<GhostDOMMeasurerProps> = ({ data, onMeasured }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const templateId = data.templateId || 'classic';
  const effectiveOrder = getResolvedTemplateSectionOrder(templateId, data);

  // Unpaginated full dataset
  const unpaginatedData: ResumeData = {
    ...data,
    pageNumber: 1,
    totalPages: 1,
    sectionOrder: {
      singleColumn: effectiveOrder.singleColumn?.filter(s => !data.hiddenSections?.includes(s)),
      mainColumn: effectiveOrder.mainColumn?.filter(s => !data.hiddenSections?.includes(s)),
      sidebarColumn: effectiveOrder.sidebarColumn?.filter(s => !data.hiddenSections?.includes(s)),
    },
  };

  const prevImmediateKeyRef = useRef<string>('');

  useIsomorphicLayoutEffect(() => {
    if (!mounted || !containerRef.current) return;

    let rafId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const executeMeasurement = () => {
      if (containerRef.current) {
        const metrics = measureGhostDOM(containerRef.current);
        onMeasured(metrics);
      }
    };

    const immediateKey = JSON.stringify([
      templateId,
      data.layout?.format,
      data.layout?.fitToOnePage,
      data.layout?.margins,
      data.layout?.spacing,
      data.typography,
      data.fontFamily,
      data.spacing,
    ]);
    const isStructuralOrDesignChange = prevImmediateKeyRef.current !== immediateKey;
    prevImmediateKeyRef.current = immediateKey;

    if (isStructuralOrDesignChange) {
      rafId = requestAnimationFrame(executeMeasurement);
    } else {
      timerId = setTimeout(() => {
        rafId = requestAnimationFrame(executeMeasurement);
      }, 60);
    }

    return () => {
      if (timerId) clearTimeout(timerId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    mounted,
    data,
    templateId,
    onMeasured,
  ]);

  // Re-measure once whenever web fonts finish loading
  useEffect(() => {
    if (!mounted || typeof document === 'undefined' || !document.fonts) return;
    let cancelled = false;
    const remeasure = () => {
      if (!cancelled && containerRef.current) {
        requestAnimationFrame(() => {
          if (!cancelled && containerRef.current) {
            onMeasured(measureGhostDOM(containerRef.current));
          }
        });
      }
    };
    document.fonts.ready.then(remeasure);
    document.fonts.addEventListener?.('loadingdone', remeasure);
    return () => {
      cancelled = true;
      document.fonts.removeEventListener?.('loadingdone', remeasure);
    };
  }, [mounted, onMeasured]);

  const renderTemplate = () => {
    const TemplateComponent = getTemplateComponent(templateId);
    return <TemplateComponent data={unpaginatedData} />;
  };

  const getFontFamilyClass = () => {
    const signatureFont = getTemplateSignatureFont(templateId);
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

  if (!mounted || typeof document === 'undefined') return null;

  const formatConfig = getPageFormatConfig(data.layout?.format);

  return createPortal(
    <div
      ref={containerRef}
      aria-hidden="true"
      data-ghost-measurer="true"
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: `${formatConfig.widthMm}mm`,
        boxSizing: 'border-box',
        opacity: 0,
        pointerEvents: 'none',
        zIndex: -9999,
      }}
      className={cn('bg-white select-none', getFontFamilyClass())}
    >
      {renderTemplate()}
    </div>,
    document.body
  );
};
