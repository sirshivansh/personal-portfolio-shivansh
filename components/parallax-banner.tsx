'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const marqueeItems = [
  'Java Backend Architecture',
  'Autonomous AI Systems',
  'AWS Serverless',
  'Full-Stack Engineering',
  'Kotlin & Jetpack Compose',
  '5 Live Deployments',
];

export function ParallaxBanner() {
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });

  // Dot-grid backdrop drifts slower than scroll speed for subtle depth
  const gridY = useTransform(scrollYProgress, [0, 1], [-36, 36]);
  // Typographic line shifts subtly in opposite depth plane
  const copyY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  return (
    <section
      ref={bannerRef}
      aria-label="Engineering capabilities overview"
      className="relative w-full overflow-hidden border-y border-line bg-elevated py-16 sm:py-20"
    >
      {/* Parallax dot-grid backdrop */}
      <motion.div
        style={reducedMotion ? undefined : { y: gridY }}
        className="pointer-events-none absolute -inset-y-12 inset-x-0 dot-grid-pattern opacity-90 will-change-transform"
        aria-hidden="true"
      />

      {/* Soft ambient accent wash */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 80% at 50% 50%, var(--accent-soft), transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-10 sm:space-y-12">
        <motion.div
          style={reducedMotion ? undefined : { y: copyY }}
          className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 will-change-transform"
        >
          <p className="text-[13px] font-medium text-accent">
            Core Engineering Focus
          </p>
          <h2 className="font-semibold text-ink text-[clamp(1.5rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.03em] sm:text-right text-balance max-w-xl">
            From normalized schemas to deployed production systems.
          </h2>
        </motion.div>

        {/* Kinetic Infinite Marquee (pauses smoothly on hover) */}
        <div className="marquee-viewport marquee-mask w-full overflow-hidden py-1">
          <div className="marquee-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="flex items-center shrink-0"
                aria-hidden={dupIdx === 1}
              >
                {marqueeItems.map((item) => (
                  <span
                    key={`${dupIdx}-${item}`}
                    className="inline-flex items-center gap-6 pr-6 sm:gap-8 sm:pr-8 text-lg sm:text-2xl font-semibold tracking-[-0.025em] text-ink-secondary hover:text-ink transition-colors whitespace-nowrap select-none"
                  >
                    <span>{item}</span>
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-accent shrink-0 opacity-70"
                      aria-hidden="true"
                    />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
