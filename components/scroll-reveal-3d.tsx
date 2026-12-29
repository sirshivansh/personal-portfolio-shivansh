'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ScrollReveal3DProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Scroll-triggered subtle 3D entrance reveal (rotateX: 8deg -> 0, y: 24 -> 0, opacity: 0 -> 1).
 * GPU-composited properties only, runs once, respects prefers-reduced-motion.
 */
export function ScrollReveal3D({
  children,
  delay = 0,
  className = '',
}: ScrollReveal3DProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '950px' }} className={className}>
      <motion.div
        initial={{ opacity: 0, y: 24, rotateX: 8 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{
          duration: 0.56,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{ transformOrigin: 'bottom center' }}
        className="h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
