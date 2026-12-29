'use client';

import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useSmoothScroll } from '@/components/smooth-scroll-provider';

export function ScrollProgressOrb() {
  const [visible, setVisible] = useState(false);
  const { scrollTo } = useSmoothScroll();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => scrollTo(0, { offset: 0, duration: 1.05 })}
      aria-label="Scroll back to top"
      title="Back to top"
      className={`no-print btn-press fixed bottom-5 right-5 z-40 w-10 h-10 rounded-full bg-surface/90 backdrop-blur-xl border border-line hover:border-accent/60 shadow-lg flex items-center justify-center cursor-pointer transition-all duration-300 focus-visible:outline-2 focus-visible:outline-accent group ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <svg
        viewBox="0 0 36 36"
        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1.5"
        />
        <motion.circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.75"
          strokeLinecap="round"
          style={{ pathLength: smoothProgress }}
        />
      </svg>
      <ArrowUp
        className="relative z-10 w-3.5 h-3.5 text-ink group-hover:text-accent transition-transform duration-200 group-hover:-translate-y-0.5"
        aria-hidden="true"
      />
    </button>
  );
}
