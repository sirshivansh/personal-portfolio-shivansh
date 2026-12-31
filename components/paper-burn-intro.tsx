'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function PaperBurnIntro() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [splitting, setSplitting] = useState(false);
  const [percent, setPercent] = useState(0);

  const skip = useCallback(() => {
    setVisible(false);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      return;
    }

    const start = performance.now();
    const countDuration = 360;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / countDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPercent(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const splitTimer = window.setTimeout(() => setSplitting(true), 400);
    const doneTimer = window.setTimeout(() => setVisible(false), 840);

    const onKey = () => skip();
    window.addEventListener('keydown', onKey, { once: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(splitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [reducedMotion, skip]);

  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <div
          onClick={skip}
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-[120] overflow-hidden cursor-pointer select-none no-print"
        >
          {/* Upper curtain panel */}
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: splitting ? '-100%' : '0%' }}
            transition={{ duration: 0.42, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 top-0 h-1/2 bg-canvas border-b border-line"
          />

          {/* Lower curtain panel */}
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: splitting ? '100%' : '0%' }}
            transition={{ duration: 0.42, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 bottom-0 h-1/2 bg-canvas border-t border-line"
          />

          {/* Electric blue → cyan → violet hairline sweep */}
          <motion.div
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{
              scaleX: 1,
              opacity: splitting ? 0 : 1,
            }}
            transition={{
              scaleX: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.16 },
            }}
            className="pointer-events-none absolute top-1/2 inset-x-0 -translate-y-1/2 h-[1.5px] origin-center"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, var(--accent) 28%, var(--accent-cyan) 50%, var(--accent-violet) 72%, transparent 100%)',
            }}
          />

          {/* Animated SM geometric monogram + loading percentage */}
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: splitting ? 0 : 1, scale: splitting ? 0.96 : 1 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6"
          >
            {/* Monogram emblem sitting just above center seam */}
            <div className="mb-8 flex flex-col items-center gap-3">
              <svg
                width="44"
                height="44"
                viewBox="0 0 44 44"
                fill="none"
                className="text-ink"
              >
                <motion.rect
                  x="2"
                  y="2"
                  width="40"
                  height="40"
                  rx="10"
                  stroke="currentColor"
                  strokeOpacity="0.22"
                  strokeWidth="1.2"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.path
                  d="M14 27.5C14 29 15.8 30 18.2 30C20.6 30 22 28.8 22 27C22 23.2 14.5 23.4 14.5 19.2C14.5 17.2 16 15.8 18.3 15.8C20.4 15.8 21.8 16.9 22 18.2"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.path
                  d="M25.5 30V16L29.5 24L33.5 16V30"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="font-display text-sm sm:text-base font-semibold tracking-[0.16em] uppercase text-ink">
                Shivansh Mishra
              </span>
            </div>

            {/* Live tabular loading readout sitting just below center seam */}
            <div className="mt-8 flex items-center gap-3 font-mono text-[10.5px] tracking-[0.18em] uppercase text-ink-muted">
              <span>19.07°N · MUMBAI</span>
              <span aria-hidden="true">·</span>
              <span className="text-accent font-semibold tabular-nums min-w-[36px] text-right">
                {String(percent).padStart(2, '0')}%
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
