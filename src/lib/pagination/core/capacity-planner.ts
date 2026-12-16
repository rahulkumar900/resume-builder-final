import { ResumeData, TemplateId } from '@/types/resume';
import { getPageFormatConfig } from '@/lib/page-format';
import {
  A4_PAGE_HEIGHT_PX,
  DEFAULT_SAFETY_MARGIN_PX,
  NormalizedResumeMetrics,
  PageCapacityMetrics,
  PageHeightBudget,
} from './types';

export interface ICapacityPlanner {
  computeBudget(data: ResumeData, measuredMetrics?: NormalizedResumeMetrics): PageHeightBudget;
  getTemplateCapacityMetrics(
    templateId?: TemplateId,
    spacing?: 'compact' | 'normal' | 'relaxed',
    hasAvatar?: boolean
  ): PageCapacityMetrics;
}

export class PageCapacityPlanner implements ICapacityPlanner {
  constructor(private readonly defaultSafetyMargin: number = DEFAULT_SAFETY_MARGIN_PX) {}

  public getTemplateCapacityMetrics(
    templateId: TemplateId = 'classic',
    spacing: 'compact' | 'normal' | 'relaxed' = 'normal',
    hasAvatar: boolean = false
  ): PageCapacityMetrics {
    const basePadding = spacing === 'compact' ? 56 : spacing === 'relaxed' ? 88 : 72;
    const runningHeader = 0;

    switch (templateId) {
      case 'ats':
      case 'classic':
      case 'ats':
      case 'modern':
        return {
          headerHeightPage1: spacing === 'compact' ? 110 : spacing === 'relaxed' ? 140 : 125,
          runningHeaderHeight: 38,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'modern':
      case 'classic':
      case 'modern':
      case 'classic':
        return {
          headerHeightPage1: spacing === 'compact' ? 120 : spacing === 'relaxed' ? 150 : 135,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'banner':
      case 'modern':
      case 'side':
        return {
          headerHeightPage1: spacing === 'compact' ? 120 : spacing === 'relaxed' ? 150 : 135,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'classic':
      case 'classic':
      case 'elegant':
        return {
          headerHeightPage1: hasAvatar
            ? (spacing === 'compact' ? 140 : spacing === 'relaxed' ? 175 : 155)
            : (spacing === 'compact' ? 115 : spacing === 'relaxed' ? 145 : 130),
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'side':
      case 'aurora':
      case 'side':
      case 'bento':
      case 'bento':
        return {
          headerHeightPage1: spacing === 'compact' ? 130 : spacing === 'relaxed' ? 165 : 145,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'duo':
        return {
          headerHeightPage1: spacing === 'compact' ? 170 : spacing === 'relaxed' ? 220 : 195,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'aurora':
        return {
          headerHeightPage1: spacing === 'compact' ? 180 : spacing === 'relaxed' ? 230 : 205,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'bento':
        return {
          headerHeightPage1: spacing === 'compact' ? 160 : spacing === 'relaxed' ? 210 : 185,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'ribbon':
        return {
          headerHeightPage1: spacing === 'compact' ? 120 : spacing === 'relaxed' ? 150 : 135,
          runningHeaderHeight: 46,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'ribbon':
        return {
          headerHeightPage1: spacing === 'compact' ? 130 : spacing === 'relaxed' ? 160 : 145,
          runningHeaderHeight: 38,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'monogram':
        return {
          headerHeightPage1: spacing === 'compact' ? 190 : spacing === 'relaxed' ? 240 : 215,
          runningHeaderHeight: 40,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'side':
      case 'side':
      case 'right':
        return {
          headerHeightPage1: hasAvatar
            ? (spacing === 'compact' ? 110 : spacing === 'relaxed' ? 135 : 120)
            : (spacing === 'compact' ? 85 : spacing === 'relaxed' ? 110 : 95),
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'aurora':
        return {
          headerHeightPage1: spacing === 'compact' ? 160 : spacing === 'relaxed' ? 200 : 180,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'bars':
        return {
          headerHeightPage1: spacing === 'compact' ? 205 : spacing === 'relaxed' ? 265 : 235,
          runningHeaderHeight: 38,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'elegant':
        return {
          headerHeightPage1: spacing === 'compact' ? 120 : spacing === 'relaxed' ? 165 : 140,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'bars':
        return {
          headerHeightPage1: spacing === 'compact' ? 95 : spacing === 'relaxed' ? 135 : 115,
          runningHeaderHeight: 38,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'side':
        return {
          headerHeightPage1: spacing === 'compact' ? 110 : spacing === 'relaxed' ? 155 : 135,
          runningHeaderHeight: 38,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'classic':
        return {
          headerHeightPage1: spacing === 'compact' ? 95 : spacing === 'relaxed' ? 135 : 115,
          runningHeaderHeight: 36,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'label':
        return {
          headerHeightPage1: spacing === 'compact' ? 70 : spacing === 'relaxed' ? 100 : 85,
          runningHeaderHeight: 34,
          pagePaddingVertical: spacing === 'compact' ? 36 : spacing === 'relaxed' ? 56 : 46,
          safetyMargin: 10,
        };
      case 'bento':
        return {
          headerHeightPage1: spacing === 'compact' ? 105 : spacing === 'relaxed' ? 145 : 125,
          runningHeaderHeight: 36,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'label':
        return {
          headerHeightPage1: spacing === 'compact' ? 75 : spacing === 'relaxed' ? 110 : 90,
          runningHeaderHeight: 34,
          pagePaddingVertical: spacing === 'compact' ? 36 : spacing === 'relaxed' ? 56 : 46,
          safetyMargin: 10,
        };
      case 'dark':
        return {
          headerHeightPage1: spacing === 'compact' ? 45 : spacing === 'relaxed' ? 65 : 55,
          runningHeaderHeight: 34,
          pagePaddingVertical: spacing === 'compact' ? 40 : spacing === 'relaxed' ? 60 : 50,
          safetyMargin: 10,
        };
      case 'modern':
        return {
          headerHeightPage1: spacing === 'compact' ? 115 : spacing === 'relaxed' ? 150 : 130,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'monogram':
        return {
          headerHeightPage1: spacing === 'compact' ? 125 : spacing === 'relaxed' ? 160 : 140,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'side':
        return {
          headerHeightPage1: spacing === 'compact' ? 195 : spacing === 'relaxed' ? 245 : 220,
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'timeline':
        return {
          headerHeightPage1: spacing === 'compact' ? 160 : spacing === 'relaxed' ? 220 : 190,
          runningHeaderHeight: 46,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'label':
        return {
          headerHeightPage1: spacing === 'compact' ? 115 : spacing === 'relaxed' ? 155 : 135,
          runningHeaderHeight: 46,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'exec':
        return {
          headerHeightPage1: spacing === 'compact' ? 130 : spacing === 'relaxed' ? 175 : 150,
          runningHeaderHeight: 46,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'monogram':
        return {
          headerHeightPage1: spacing === 'compact' ? 155 : spacing === 'relaxed' ? 195 : 175,
          runningHeaderHeight: 46,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'bars':
        return {
          headerHeightPage1: spacing === 'compact' ? 115 : spacing === 'relaxed' ? 155 : 135,
          runningHeaderHeight: 46,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'nova':
        return {
          headerHeightPage1: spacing === 'compact' ? 110 : spacing === 'relaxed' ? 150 : 130,
          runningHeaderHeight: 46,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
      case 'modern':
      case 'aurora':
      case 'classic':
      default:
        return {
          headerHeightPage1: hasAvatar
            ? (spacing === 'compact' ? 180 : spacing === 'relaxed' ? 220 : 200)
            : (spacing === 'compact' ? 155 : spacing === 'relaxed' ? 195 : 175),
          runningHeaderHeight: runningHeader,
          pagePaddingVertical: basePadding,
          safetyMargin: this.defaultSafetyMargin,
        };
    }
  }

  public computeBudget(data: ResumeData, measuredMetrics?: NormalizedResumeMetrics): PageHeightBudget {
    const pageHeightPx = getPageFormatConfig(data.layout?.format).heightPx;

    if (measuredMetrics) {
      const effectiveRunningHeaderH = measuredMetrics.runningHeaderHeight ?? 0;
      const pageNextCapacity = Math.max(
        500,
        pageHeightPx -
          measuredMetrics.paddingVertical -
          effectiveRunningHeaderH -
          this.defaultSafetyMargin
      );

      const mainHeaderH = measuredMetrics.headerHeightMainPage1 ?? measuredMetrics.headerHeightPage1;
      const sidebarHeaderH = measuredMetrics.headerHeightSidebarPage1 ?? measuredMetrics.headerHeightPage1;

      const mainPage1Capacity = Math.max(
        400,
        pageHeightPx -
          measuredMetrics.paddingVertical -
          mainHeaderH -
          this.defaultSafetyMargin
      );

      const sidebarPage1Capacity = Math.max(
        400,
        pageHeightPx -
          measuredMetrics.paddingVertical -
          sidebarHeaderH -
          this.defaultSafetyMargin
      );

      const defaultPage1Capacity = Math.min(mainPage1Capacity, sidebarPage1Capacity);

      const mainBudget: PageHeightBudget = {
        page1Capacity: mainPage1Capacity,
        pageNextCapacity,
        capacities: [
          mainPage1Capacity,
          pageNextCapacity,
          pageNextCapacity,
          pageNextCapacity,
          pageNextCapacity,
        ],
      };

      const sidebarBudget: PageHeightBudget = {
        page1Capacity: sidebarPage1Capacity,
        pageNextCapacity,
        capacities: [
          sidebarPage1Capacity,
          pageNextCapacity,
          pageNextCapacity,
          pageNextCapacity,
          pageNextCapacity,
        ],
      };

      return {
        page1Capacity: defaultPage1Capacity,
        pageNextCapacity,
        capacities: [
          defaultPage1Capacity,
          pageNextCapacity,
          pageNextCapacity,
          pageNextCapacity,
          pageNextCapacity,
        ],
        mainBudget,
        sidebarBudget,
      };
    }

    const { templateId = 'classic', spacing = 'normal', personalInfo } = data;
    const hasAvatar = Boolean(personalInfo?.avatarUrl);
    const metrics = this.getTemplateCapacityMetrics(templateId, spacing, hasAvatar);

    const pageNextCapacity =
      pageHeightPx - metrics.pagePaddingVertical - metrics.runningHeaderHeight - metrics.safetyMargin;

    // For templates with asymmetric column headers (Stockholm, Dublin, Sydney)
    let mainHeaderH = metrics.headerHeightPage1;
    let sidebarHeaderH = metrics.headerHeightPage1;

    if (templateId === 'profile') {
      mainHeaderH = spacing === 'compact' ? 65 : spacing === 'relaxed' ? 85 : 75;
      sidebarHeaderH = hasAvatar
        ? (spacing === 'compact' ? 210 : spacing === 'relaxed' ? 270 : 240)
        : (spacing === 'compact' ? 110 : spacing === 'relaxed' ? 150 : 130);
    }

    const mainPage1Capacity = Math.max(
      400,
      pageHeightPx - metrics.pagePaddingVertical - mainHeaderH - metrics.safetyMargin
    );
    const sidebarPage1Capacity = Math.max(
      400,
      pageHeightPx - metrics.pagePaddingVertical - sidebarHeaderH - metrics.safetyMargin
    );

    const defaultPage1Capacity = Math.min(mainPage1Capacity, sidebarPage1Capacity);

    const mainBudget: PageHeightBudget = {
      page1Capacity: mainPage1Capacity,
      pageNextCapacity,
      capacities: [
        mainPage1Capacity,
        pageNextCapacity,
        pageNextCapacity,
        pageNextCapacity,
        pageNextCapacity,
      ],
    };

    const sidebarBudget: PageHeightBudget = {
      page1Capacity: sidebarPage1Capacity,
      pageNextCapacity,
      capacities: [
        sidebarPage1Capacity,
        pageNextCapacity,
        pageNextCapacity,
        pageNextCapacity,
        pageNextCapacity,
      ],
    };

    return {
      page1Capacity: defaultPage1Capacity,
      pageNextCapacity,
      capacities: [
        defaultPage1Capacity,
        pageNextCapacity,
        pageNextCapacity,
        pageNextCapacity,
        pageNextCapacity,
      ],
      mainBudget,
      sidebarBudget,
    };
  }
}
