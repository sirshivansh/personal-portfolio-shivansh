'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Barely-visible architectural hairline & dot grid drifting seamlessly at 0.2x scroll speed.
 * Uses pure GPU transform modulo 64px so it stays sharp and smooth on any page height.
 */
export function AmbientParallaxGrid() {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (latest) => -((latest * 0.2) % 64));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <motion.div
        style={reducedMotion ? undefined : { y }}
        className="architectural-parallax-grid absolute inset-x-0 -top-[64px] bottom-[-64px] w-full will-change-transform"
      />
    </div>
  );
}
