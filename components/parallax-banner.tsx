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

const ROW_TOP = [
  'Java Backend Architecture',
  'Autonomous AI Systems',
  'AWS Serverless',
  'Distributed Workflows',
];

const ROW_BOTTOM = [
  'Full-Stack Engineering',
  'Kotlin & Jetpack Compose',
  'Digital Twins & 3D Web',
  '5 Live Deployments',
];

function wrap(min: number, max: number, v: number): number {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
}

/**
 * Awwwards-Tier Cinematic Scroll Transition Curtain
 * - Overlaps bottom of Hero (-mt-[14svh] z-20) so there is zero abrupt horizontal cut
 * - Scrubs an expanding rounded-aperture clip-path + scale depth reveal via Lenis/useScroll
 * - Luminous electric-blue → cyan → violet horizon seam sweeps across top edge on entry
 * - Opposing dual-track kinetic marquee (filled + outlined stroke) that skews subtly and
 *   accelerates/reverses direction dynamically with scroll velocity
 */
export function ParallaxBanner() {
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotion();

  const { scrollY, scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });

  // Expanding aperture curtain reveal on entry
  const sheetScale = useTransform(scrollYProgress, [0, 0.34], [0.91, 1]);
  const sheetRadius = useTransform(scrollYProgress, [0, 0.34], [48, 0]);
  const sheetClip = useTransform(
    scrollYProgress,
    [0, 0.34],
    ['inset(6% 3% 0% 3% round 48px)', 'inset(0% 0% 0% 0% round 0px)']
  );
  const glowBeamScaleX = useTransform(scrollYProgress, [0.04, 0.38], [0.15, 1]);
  const glowBeamOpacity = useTransform(scrollYProgress, [0.02, 0.25, 0.55], [0, 1, 0.35]);

  // Multi-layer vertical parallax depth
  const gridY = useTransform(scrollYProgress, [0, 1], [-54, 54]);
  const titleY = useTransform(scrollYProgress, [0.05, 0.48], [42, -14]);
  const titleOpacity = useTransform(scrollYProgress, [0.06, 0.28], [0, 1]);
  const lineRightX = useTransform(scrollYProgress, [0.04, 0.42], [44, 0]);

  // Scroll-velocity-driven opposing dual-track marquee + subtle velocity skew
  const baseTopX = useMotionValue(0);
  const baseBotX = useMotionValue(-50);
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 46,
    stiffness: 340,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.6], {
    clamp: false,
  });
  const trackSkew = useTransform(smoothVelocity, [-1800, 0, 1800], [-6, 0, 6]);

  const directionRef = useRef(1);
  const topX = useTransform(baseTopX, (v) => `${wrap(-50, 0, v)}%`);
  const botX = useTransform(baseBotX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reducedMotion || hovered) return;
    const baseSpeed = 3.2;
    const vf = velocityFactor.get();

    if (vf < -0.05) {
      directionRef.current = -1;
    } else if (vf > 0.05) {
      directionRef.current = 1;
    }

    const dt = Math.min(delta, 64) / 1000;
    const speedMultiplier = Math.min(Math.abs(vf), 4.8);
    const moveBy = directionRef.current * baseSpeed * (1 + speedMultiplier) * dt;

    baseTopX.set(baseTopX.get() - moveBy);
    baseBotX.set(baseBotX.get() + moveBy * 0.92);
  });

  return (
    <section
      ref={bannerRef}
      aria-label="Engineering capabilities transition"
      className="relative z-20 w-full -mt-[10svh] pt-[4svh] overflow-x-clip"
    >
      <motion.div
        style={
          reducedMotion
            ? undefined
            : {
                scale: sheetScale,
                borderTopLeftRadius: sheetRadius,
                borderTopRightRadius: sheetRadius,
                clipPath: sheetClip,
              }
        }
        className="relative w-full overflow-hidden border-t border-line bg-surface/95 backdrop-blur-2xl py-20 sm:py-24 will-change-transform shadow-[0_-24px_80px_-28px_rgba(5,7,14,0.65)]"
      >
        {/* Luminous electric-blue → cyan → violet horizon seam gliding along top edge */}
        <motion.div
          aria-hidden="true"
          style={
            reducedMotion
              ? undefined
              : { scaleX: glowBeamScaleX, opacity: glowBeamOpacity }
          }
          className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] origin-center"
        >
          <div
            className="w-full h-full"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, var(--accent) 26%, var(--accent-cyan) 50%, var(--accent-violet) 74%, transparent 100%)',
            }}
          />
        </motion.div>

        {/* Ambient rising aura wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[340px] blur-3xl opacity-70"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.16) 0%, rgba(139, 92, 246, 0.12) 45%, transparent 74%)',
          }}
        />

        {/* Parallax architectural dot-grid backdrop */}
        <motion.div
          style={reducedMotion ? undefined : { y: gridY }}
          className="pointer-events-none absolute -inset-y-16 inset-x-0 dot-grid-pattern opacity-80 will-change-transform"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-14 sm:space-y-16">
          {/* Editorial Heading Reveal with Dual-Axis Depth Parallax */}
          <motion.div
            style={reducedMotion ? undefined : { y: titleY, opacity: titleOpacity }}
            className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6 will-change-transform"
          >
            <div className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                Core Engineering Focus
              </p>
              <p className="text-xs sm:text-sm text-ink-muted max-w-[34ch]">
                Architecture first. Resilient systems from database schema to live interface.
              </p>
            </div>

            <motion.h2
              style={reducedMotion ? undefined : { x: lineRightX }}
              className="font-display font-semibold text-ink text-[clamp(1.75rem,3.6vw,3.1rem)] leading-[1.03] tracking-[-0.04em] sm:text-right text-balance max-w-2xl will-change-transform"
            >
              From normalized schemas to{' '}
              <span className="accent-gradient-text">deployed production systems.</span>
            </motion.h2>
          </motion.div>

          {/* Opposing Dual-Track Velocity-Skewed Kinetic Marquee */}
          <motion.div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={reducedMotion ? undefined : { skewX: trackSkew }}
            className="space-y-4 sm:space-y-5 will-change-transform"
          >
            {/* Top Track — Bold Filled Display moving Left */}
            <div className="marquee-mask w-full overflow-hidden">
              <motion.div
                style={reducedMotion ? undefined : { x: topX }}
                className="flex w-max will-change-transform"
              >
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    className="flex items-center shrink-0"
                    aria-hidden={dupIdx === 1}
                  >
                    {ROW_TOP.map((item) => (
                      <span
                        key={`${dupIdx}-${item}`}
                        className="inline-flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12 font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.035em] text-ink/90 hover:text-accent transition-colors whitespace-nowrap select-none"
                      >
                        <span>{item}</span>
                        <span
                          className="w-2 h-2 rounded-full bg-accent shrink-0"
                          aria-hidden="true"
                        />
                      </span>
                    ))}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Bottom Track — Editorial Outlined Stroke Display moving Right */}
            <div className="marquee-mask w-full overflow-hidden">
              <motion.div
                style={reducedMotion ? undefined : { x: botX }}
                className="flex w-max will-change-transform"
              >
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    className="flex items-center shrink-0"
                    aria-hidden={dupIdx === 1}
                  >
                    {ROW_BOTTOM.map((item) => (
                      <span
                        key={`${dupIdx}-${item}`}
                        className="inline-flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12 font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.035em] marquee-outline-text whitespace-nowrap select-none"
                      >
                        <span>{item}</span>
                        <span
                          className="w-2 h-2 rounded-full border border-accent-violet shrink-0"
                          aria-hidden="true"
                        />
                      </span>
                    ))}
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
