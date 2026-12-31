'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·°';
const BASE_EYEBROW = 'MUMBAI, INDIA · 19.07°N 72.87°E · IST';

/**
 * Compact monospace status eyebrow with pulsing dot, live IST clock,
 * and subtle cyber-glyph scramble decode on hover.
 */
export function ScrambleEyebrow() {
  const reducedMotion = useReducedMotion();
  const [label, setLabel] = useState(BASE_EYEBROW);
  const [clock, setClock] = useState('');
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setClock(formatted);
      } catch {
        setClock('');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const triggerScramble = useCallback(() => {
    if (reducedMotion) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const start = performance.now();
    const duration = 380;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const revealedCount = Math.floor(progress * BASE_EYEBROW.length);
      let next = '';
      for (let i = 0; i < BASE_EYEBROW.length; i++) {
        const ch = BASE_EYEBROW[i];
        if (ch === ' ' || ch === '·' || ch === ',' || ch === '.' || ch === '°') {
          next += ch;
        } else if (i < revealedCount) {
          next += ch;
        } else {
          next += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        }
      }
      setLabel(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        setLabel(BASE_EYEBROW);
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      onMouseEnter={triggerScramble}
      className="group inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.11em] uppercase text-ink-muted hover:text-ink transition-colors cursor-default select-none text-left"
      aria-label="Mumbai, India coordinates and live IST time"
    >
      <span className="relative inline-flex w-1.5 h-1.5 shrink-0">
        <span className="absolute inset-0 rounded-full bg-live subtle-pulse-dot" />
        <span className="relative inline-flex w-1.5 h-1.5 rounded-full bg-live" />
      </span>
      <span className="tabular-nums">
        {label}
        {clock ? ` ${clock}` : ''}
      </span>
    </button>
  );
}

const ROLES = [
  'Backend Engineer',
  'Full-Stack Builder',
  'AI Systems Architect',
  'Java & Cloud Developer',
];

/**
 * 3D vertical elastic slot-morph identity ticker (NO typewriter).
 */
export function MorphRoleTicker() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % ROLES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <div className="h-6 flex items-center text-[13.5px] font-mono font-medium text-accent tracking-[0.02em]">
        {ROLES[0]}
      </div>
    );
  }

  return (
    <div
      className="relative h-6 overflow-hidden select-none"
      style={{ perspective: '600px' }}
      aria-live="off"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={ROLES[index]}
          initial={{ y: '75%', opacity: 0, rotateX: -65 }}
          animate={{ y: '0%', opacity: 1, rotateX: 0 }}
          exit={{ y: '-75%', opacity: 0, rotateX: 65 }}
          transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block origin-center font-mono text-[13px] xl:text-[13.5px] font-medium tracking-[0.02em] text-accent whitespace-nowrap"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {ROLES[index]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/**
 * Rolling odometer counter for verified Hero stat cells.
 */
export function OdometerCounter({
  target,
  prefix = '',
  pad = 0,
}: {
  target: number;
  prefix?: string;
  pad?: number;
}) {
  const reducedMotion = useReducedMotion();
  const [val, setVal] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion) {
      setVal(target);
      return;
    }

    const start = performance.now();
    const duration = 720;
    const delay = 480;
    let rafId = 0;

    const timer = window.setTimeout(() => {
      const tick = (now: number) => {
        const t = Math.min(1, (now - start - delay) / duration);
        const eased = 1 - Math.pow(1 - Math.max(0, t), 4);
        setVal(Math.round(target * eased));
        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setVal(target);
        }
      };
      rafId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      window.clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, reducedMotion]);

  const formatted = pad > 0 ? String(val).padStart(pad, '0') : String(val);

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
    </span>
  );
}
