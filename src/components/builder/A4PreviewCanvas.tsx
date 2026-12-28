'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ResumeData } from '@/types/resume';
import { ResumeRenderer } from '@/components/resume-templates/ResumeRenderer';
import { getPageFormatConfig, PageFormat } from '@/lib/page-format';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface A4PreviewCanvasProps {
  resume: ResumeData;
  scale: number;
  setScale?: (scale: number) => void;
  onFitToScreen?: () => void;
  onFormatChange?: (format: PageFormat) => void;
  isMobileCustomizing?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  showPlaceholders?: boolean;
}

export const A4PreviewCanvas: React.FC<A4PreviewCanvasProps> = ({
  resume,
  scale,
  setScale,
  onFitToScreen,
  onFormatChange,
  isMobileCustomizing = false,
  isExpanded = false,
  onToggleExpand,
  showPlaceholders = false,
}) => {
  const docRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pinchRef = useRef<{ dist: number; startScale: number } | null>(null);
  const swipeRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastTapRef = useRef<number>(0);
  const [pageCount, setPageCount] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single');

  const formatConfig = getPageFormatConfig(resume.layout?.format);
  const currentFormat = formatConfig.id;

  useEffect(() => {
    const el = docRef.current;
    if (!el) return;

    const updateDimensions = () => {
      const totalAttr = el.getAttribute('data-total-pages');
      let count = 1;
      if (totalAttr) {
        count = parseInt(totalAttr, 10);
      } else {
        const sheets = el.querySelectorAll('.a4-page-sheet');
        count = Math.max(1, sheets.length);
      }
      setPageCount(count);
      setCurrentPage((prev) => (prev > count ? count : Math.max(1, prev)));
    };

    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    observer.observe(el);

    return () => observer.disconnect();
  }, [resume]);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(pageCount, prev + 1));
  };

  // Keyboard navigation for pages & Escape to exit expanded preview
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid intercepting if user is typing in an input/textarea
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || (e.target as HTMLElement)?.isContentEditable) {
        return;
      }

      if (e.key === 'Escape' && isExpanded && onToggleExpand) {
        e.preventDefault();
        onToggleExpand();
        return;
      }

      if (pageCount > 1) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrevPage();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNextPage();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pageCount, isExpanded, onToggleExpand]);

  // Ctrl/Cmd + Scroll wheel zoom support
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !setScale) return;

    const handleWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.05 : 0.05;
      const next = Math.min(1.4, Math.max(0.35, parseFloat((scale + delta).toFixed(2))));
      setScale(next);
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [scale, setScale]);

  // Touch gestures for mobile: 2-finger pinch-to-zoom, swipe to flip pages, and double-tap zoom toggle
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && setScale) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), startScale: scale };
      swipeRef.current = null;
      return;
    }
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      swipeRef.current = { x: touch.clientX, y: touch.clientY, t: Date.now() };
      // Double-tap toggles between fit-to-screen and 100% readable zoom on touch devices
      if (setScale) {
        const now = Date.now();
        if (now - lastTapRef.current < 280) {
          lastTapRef.current = 0;
          if (scale < 0.85) {
            setScale(1);
          } else if (onFitToScreen) {
            onFitToScreen();
          } else {
            setScale(0.5);
          }
        } else {
          lastTapRef.current = now;
        }
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current && setScale) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchRef.current.dist > 0) {
        const ratio = dist / pinchRef.current.dist;
        const next = Math.min(1.8, Math.max(0.35, parseFloat((pinchRef.current.startScale * ratio).toFixed(2))));
        setScale(next);
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchRef.current = null;
    }
    // Single-finger horizontal swipe to flip pages when viewing 1-by-1 at fit zoom
    if (
      e.touches.length === 0 &&
      swipeRef.current &&
      viewMode === 'single' &&
      pageCount > 1 &&
      scale <= 0.65 &&
      e.changedTouches.length === 1
    ) {
      const end = e.changedTouches[0];
      const dx = end.clientX - swipeRef.current.x;
      const dy = end.clientY - swipeRef.current.y;
      const dt = Date.now() - swipeRef.current.t;
      if (dt < 450 && Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0) handleNextPage();
        else handlePrevPage();
      }
    }
    if (e.touches.length === 0) {
      swipeRef.current = null;
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden select-none">
      {/* Studio Drafting Backdrop + Scrollable Paper Viewport */}
      {/* Use items-start + mx-auto (not items-center) so zoomed-in left edges remain scrollable on mobile */}
      <div
        ref={scrollContainerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full h-full flex-1 overflow-auto overscroll-contain flex flex-col items-start justify-start px-2.5 pt-3 pb-28 sm:px-8 sm:pt-7 sm:pb-24 bg-[#e9eee9] dark:bg-[#08100d]"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(20, 128, 90, 0.14) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {/* Dynamic Scaled Canvas Container */}
        <div
          className="transition-[width,height] duration-150 flex justify-center shrink-0 mx-auto my-auto"
          style={{
            width: `${formatConfig.widthMm * scale}mm`,
            height: viewMode === 'all'
              ? `${(formatConfig.heightMm * pageCount + (pageCount - 1) * 8) * scale}mm`
              : `${formatConfig.heightMm * scale}mm`,
            position: 'relative',
          }}
        >
          <div
            className="rounded-[2px] shadow-[0_20px_50px_-12px_rgba(15,34,25,0.22)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7)] ring-1 ring-black/5"
            style={{
              width: `${formatConfig.widthMm}mm`,
              transform: `scale(${scale})`,
              transformOrigin: 'top center',
            }}
          >
            <ResumeRenderer
              ref={docRef}
              data={resume}
              isPrint={false}
              showPlaceholders={showPlaceholders}
              activePage={viewMode === 'all' ? undefined : currentPage}
              onPageCountChange={(count) => {
                setPageCount(count);
                setCurrentPage((prev) => (prev > count ? count : Math.max(1, prev)));
              }}
            />
          </div>
        </div>
      </div>

      {/* Floating Bottom Center Control Dock (safe-area aware & horizontally scrollable on narrow phones) */}
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-5 z-30 flex justify-center px-2 sm:px-3',
          isMobileCustomizing && 'hidden sm:flex'
        )}
      >
        <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center bg-card/95 text-foreground rounded-full px-2 py-1.5 sm:px-2.5 shadow-xl border border-border gap-1 sm:gap-2 text-xs select-none transition-all backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Zoom Out Button (-) */}
          <button
            type="button"
            onClick={() => setScale && setScale(Math.max(0.35, parseFloat((scale - 0.1).toFixed(2))))}
            disabled={scale <= 0.35}
            className="w-8 h-8 sm:w-7 sm:h-7 shrink-0 rounded-full hover:bg-muted active:bg-muted disabled:opacity-35 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer touch-manipulation"
            title="Zoom out (Ctrl + Scroll)"
            aria-label="Zoom out"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          {/* Zoom Percentage Readout */}
          <button
            type="button"
            onClick={() => setScale && setScale(1)}
            className="min-w-[40px] sm:min-w-[42px] shrink-0 px-1 sm:px-1.5 py-1 rounded-full text-[11px] sm:text-xs font-bold tabular-nums text-foreground hover:bg-muted transition-colors cursor-pointer text-center touch-manipulation"
            title="Reset zoom to 100%"
          >
            {Math.round(scale * 100)}%
          </button>

          {/* Zoom In Button (+) */}
          <button
            type="button"
            onClick={() => setScale && setScale(Math.min(1.8, parseFloat((scale + 0.1).toFixed(2))))}
            disabled={scale >= 1.8}
            className="w-8 h-8 sm:w-7 sm:h-7 shrink-0 rounded-full hover:bg-muted active:bg-muted disabled:opacity-35 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer touch-manipulation"
            title="Zoom in (Ctrl + Scroll)"
            aria-label="Zoom in"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          {/* Fit Button */}
          {onFitToScreen && (
            <button
              type="button"
              onClick={onFitToScreen}
              className="shrink-0 px-2.5 py-1.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-semibold text-foreground bg-muted/70 hover:bg-secondary hover:text-[#14805a] dark:hover:text-[#5ad1a2] transition-colors cursor-pointer touch-manipulation"
              title="Fit page to screen"
            >
              Fit
            </button>
          )}

          <span className="h-4 w-[1px] shrink-0 bg-border mx-0.5" />

          {/* Page Count Indicator / Switcher */}
          {pageCount > 1 ? (
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={currentPage <= 1}
                className="w-8 h-8 sm:w-7 sm:h-7 shrink-0 rounded-full hover:bg-muted active:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors touch-manipulation"
                title="Previous page (Left Arrow)"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] sm:text-xs font-semibold tabular-nums text-foreground px-0.5 sm:px-1 whitespace-nowrap">
                {currentPage} / {pageCount}
              </span>
              <button
                type="button"
                onClick={handleNextPage}
                disabled={currentPage >= pageCount}
                className="w-8 h-8 sm:w-7 sm:h-7 shrink-0 rounded-full hover:bg-muted active:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors touch-manipulation"
                title="Next page (Right Arrow)"
                aria-label="Next page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode((prev) => (prev === 'all' ? 'single' : 'all'))}
                className={cn(
                  "shrink-0 px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 touch-manipulation",
                  viewMode === 'all'
                    ? "bg-[#0f2219] dark:bg-[#e9f2ed] text-[#f3f6f4] dark:text-[#0f2219] font-bold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                title={viewMode === 'all' ? "View one page at a time" : "View all pages stacked"}
              >
                <Layers className="w-3 h-3" />
                <span className="hidden sm:inline">{viewMode === 'all' ? 'All' : '1-by-1'}</span>
              </button>
            </div>
          ) : (
            <span className="text-[11px] sm:text-xs font-medium text-muted-foreground px-1.5 whitespace-nowrap shrink-0">
              1 pg
            </span>
          )}

          {/* Quick Format Switcher */}
          {onFormatChange && (
            <>
              <span className="hidden sm:inline-block h-4 w-[1px] shrink-0 bg-border mx-0.5" />
              <div className="hidden sm:flex items-center bg-muted rounded-full p-0.5 text-[11px] font-semibold shrink-0">
                <button
                  type="button"
                  onClick={() => onFormatChange('A4')}
                  className={cn(
                    'px-2.5 py-0.5 rounded-full transition-all cursor-pointer',
                    currentFormat === 'A4'
                      ? 'bg-card text-[#14805a] dark:text-[#5ad1a2] font-bold shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  title="A4 Format (210 × 297 mm)"
                >
                  A4
                </button>
                <button
                  type="button"
                  onClick={() => onFormatChange('Letter')}
                  className={cn(
                    'px-2.5 py-0.5 rounded-full transition-all cursor-pointer',
                    currentFormat === 'Letter'
                      ? 'bg-card text-[#14805a] dark:text-[#5ad1a2] font-bold shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  title="US Letter Format (8.5 × 11 in)"
                >
                  Letter
                </button>
              </div>
            </>
          )}

          {/* Desktop Expand / Focus View Toggle */}
          {onToggleExpand && (
            <>
              <span className="hidden lg:inline-block h-4 w-[1px] bg-border mx-0.5" />
              <button
                type="button"
                onClick={onToggleExpand}
                className={cn(
                  'hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer',
                  isExpanded
                    ? 'bg-[#f2b632] text-[#0f2219] font-bold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
                title={isExpanded ? 'Exit full preview (Esc)' : 'Expand preview'}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{isExpanded ? 'Split' : 'Expand'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
