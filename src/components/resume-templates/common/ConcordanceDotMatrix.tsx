'use client';

import React from 'react';

export const CONCORDANCE_FIVE_DOT_COLS: React.CSSProperties = {
  gridTemplateColumns: 'minmax(0,1fr) repeat(5,24px) 34px',
};

const FIVE_DOT_INDICES = [1, 2, 3, 4, 5] as const;

interface ConcordanceMatrixHeaderProps {
  /** Column title rendered on the left (e.g. "Skill" or "Language"). */
  label: string;
  /** Number of dot columns (defaults to 5 for proficiency mode). */
  columnCount?: number;
  style?: React.CSSProperties;
}

/**
 * Shared header row for Concordance matrix tables (`SKILL | 01 .. 05 | Σ`).
 */
export const ConcordanceMatrixHeader = React.memo(function ConcordanceMatrixHeader({
  label,
  columnCount = 5,
  style = CONCORDANCE_FIVE_DOT_COLS,
}: ConcordanceMatrixHeaderProps) {
  return (
    <div className="rb-mx rb-mh" style={style}>
      <span>{label}</span>
      {Array.from({ length: columnCount }, (_, i) => (
        <i key={i} style={{ gridColumn: i + 2 }}>
          {String(i + 1).padStart(2, '0')}
        </i>
      ))}
      <em style={{ gridColumn: columnCount + 2 }}>&#931;</em>
    </div>
  );
});

interface ConcordanceDotRowProps {
  /** Skill or language name displayed in column 1. */
  name: string;
  /** Filled dot count (1–5). */
  filled: number;
  /** Ghost data attribute for Canvas inline selection (item id). */
  ghostItemId?: string;
  /** Ghost data attribute for Canvas inline selection (bullet index). */
  ghostBulletIdx?: number;
  /** Additional classes (e.g. break-inside-avoid). */
  className?: string;
}

/**
 * Shared flat 5-dot proficiency row for Concordance (`rb-mx-flat`).
 * Renders uniform 8×8 dots with no horizontal row divider and no connecting line.
 */
export const ConcordanceDotRow = React.memo(function ConcordanceDotRow({
  name,
  filled,
  ghostItemId,
  ghostBulletIdx,
  className,
}: ConcordanceDotRowProps) {
  return (
    <div
      data-ghost-item={ghostItemId}
      data-ghost-bullet={ghostBulletIdx}
      className={className ? `rb-mx rb-mx-flat ${className}` : 'rb-mx rb-mx-flat'}
      style={CONCORDANCE_FIVE_DOT_COLS}
    >
      <span>{name}</span>
      {FIVE_DOT_INDICES.map((n) => (
        <i key={n} className={n <= filled ? 'on' : undefined} style={{ gridColumn: n + 1 }} />
      ))}
      <em style={{ gridColumn: 7 }}>{filled}</em>
    </div>
  );
});
