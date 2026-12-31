'use client';

import { useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const marqueeItems = [
  'Java Backend Architecture',
  'Autonomous AI Systems',
  'AWS Serverless',
  'Full-Stack Engineering',
  'Kotlin & Jetpack Compose',
  '6 Live Deployments',
];

function wrap(min: number, max: number, v: number): number {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
}

export function ParallaxBanner() {
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotion();

  const { scrollY, scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });

  // Subtle vertical parallax on backdrop grid & heading
  const gridY = useTransform(scrollYProgress, [0, 1], [-36, 36]);
  const copyY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  // Scroll-velocity-driven horizontal marquee
  const baseX = useMotionValue(0);
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 52,
    stiffness: 380,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.2], {
    clamp: false,
  });

  const directionRef = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reducedMotion || hovered) return;
    const baseSpeed = 3.6; // gentle % per second
    const vf = velocityFactor.get();

    // Reverse drift direction seamlessly when scrolling up vs. down
    if (vf < -0.04) {
      directionRef.current = -1;
    } else if (vf > 0.04) {
      directionRef.current = 1;
    }

    const dt = Math.min(delta, 64) / 1000;
    const speedMultiplier = Math.min(Math.abs(vf), 4.5);
    const moveBy =
      directionRef.current * baseSpeed * (1 + speedMultiplier) * dt;

    baseX.set(baseX.get() - moveBy);
  });

  return (
    <section
      ref={bannerRef}
      aria-label="Engineering capabilities overview"
      className="relative w-full overflow-hidden border-y border-line bg-elevated py-11 sm:py-16 lg:py-20"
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

        {/* Scroll-Velocity Kinetic Infinite Marquee (accelerates & reverses with scroll) */}
        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="marquee-mask w-full overflow-hidden py-1"
        >
          <motion.div
            style={reducedMotion ? undefined : { x }}
            className="flex w-max will-change-transform"
          >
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
          </motion.div>
        </div>
      </div>
    </section>
  );
}
