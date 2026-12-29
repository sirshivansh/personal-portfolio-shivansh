'use client';

import type { ReactNode } from 'react';

interface GlassTooltipProps {
  content: string;
  children: ReactNode;
  side?: 'top' | 'bottom';
  className?: string;
}

export function GlassTooltip({
  content,
  children,
  side = 'top',
  className = '',
}: GlassTooltipProps) {
  const positionClass =
    side === 'top'
      ? 'bottom-full mb-2 translate-y-1 group-hover/tip:translate-y-0 group-focus-within/tip:translate-y-0'
      : 'top-full mt-2 -translate-y-1 group-hover/tip:translate-y-0 group-focus-within/tip:translate-y-0';

  return (
    <span className={`relative inline-flex group/tip ${className}`}>
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-50 px-2.5 py-1 rounded-lg text-[11px] font-medium leading-snug text-ink bg-surface/92 backdrop-blur-md border border-line-strong shadow-lg whitespace-nowrap max-w-[240px] truncate opacity-0 transition-all duration-150 ease-out group-hover/tip:opacity-100 group-focus-within/tip:opacity-100 ${positionClass}`}
      >
        {content}
      </span>
    </span>
  );
}
