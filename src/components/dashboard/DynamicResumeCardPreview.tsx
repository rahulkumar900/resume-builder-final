'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ResumeData } from '@/types/resume';
import { ResumeRenderer } from '@/components/resume-templates/ResumeRenderer';
import { ResumePreviewHeadingContext } from '@/components/resume-templates/UnifiedResumeTemplate';

interface DynamicResumeCardPreviewProps {
  resume: ResumeData;
  className?: string;
  showAllPages?: boolean;
}

export const DynamicResumeCardPreview: React.FC<DynamicResumeCardPreviewProps> = ({
  resume,
  className = '',
  showAllPages = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(0.28);
  const [pageCount, setPageCount] = useState<number>(1);

  useEffect(() => {
    if (!containerRef.current) return;
    const updateScale = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        if (width > 0) {
          setScale(width / 794);
        }
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  if (showAllPages) {
    const unscaledHeight = pageCount * 1123 + Math.max(0, pageCount - 1) * 32;
    return (
      <div
        ref={containerRef}
        style={{ height: `${unscaledHeight * scale}px` }}
        className={`relative w-full overflow-hidden select-none pointer-events-none ${className}`}
      >
        <div
          style={{
            width: '794px',
            height: `${unscaledHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="absolute top-0 left-0"
        >
          <ResumePreviewHeadingContext.Provider value={true}>
            <ResumeRenderer data={resume} onPageCountChange={setPageCount} />
          </ResumePreviewHeadingContext.Provider>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[794/1123] overflow-hidden bg-white select-none pointer-events-none ${className}`}
    >
      <div
        style={{
          width: '794px',
          height: '1123px',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="absolute top-0 left-0 bg-white"
      >
        <ResumePreviewHeadingContext.Provider value={true}>
          <ResumeRenderer data={resume} activePage={1} />
        </ResumePreviewHeadingContext.Provider>
      </div>
    </div>
  );
};
