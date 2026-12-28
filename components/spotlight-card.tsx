'use client';

import type { HTMLAttributes, ReactNode, MouseEvent } from 'react';
import { useRef } from 'react';

interface SpotlightCardProps extends HTMLAttributes<HTMLElement> {
  as?: 'article' | 'div';
  children: ReactNode;
  className?: string;
}

export function SpotlightCard({
  as = 'article',
  children,
  className = '',
  onMouseMove,
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLElement | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  const Tag = as;

  return (
    <Tag
      ref={ref as never}
      onMouseMove={handleMouseMove}
      className={`spotlight-card ${className}`}
      {...props}
    >
      <div className="relative z-10 h-full w-full flex flex-col justify-between">
        {children}
      </div>
    </Tag>
  );
}
