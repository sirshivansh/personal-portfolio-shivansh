'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useMicroSfx } from '@/components/micro-sfx-provider';

export function ThemeToggle() {
  const [dark, setDark] = useState(true);
  const [mounted, setMounted] = useState(false);
  const { playTick } = useMicroSfx();

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    playTick();
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('portfolio-theme', next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  };

  const isDark = mounted ? dark : true;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggle}
      aria-label={mounted ? (isDark ? 'Switch to light mode' : 'Switch to dark mode') : 'Toggle color theme'}
      title={mounted ? (isDark ? 'Switch to light mode' : 'Switch to dark mode') : 'Toggle theme'}
      className="btn-press relative inline-flex items-center w-[54px] h-8 p-1 rounded-full bg-elevated border border-line hover:border-line-strong transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
    >
      {/* Subtle background icons inside track */}
      <span className="pointer-events-none flex w-full items-center justify-between px-1" aria-hidden="true">
        <Sun
          className={`w-3 h-3 transition-opacity duration-200 ${
            isDark ? 'opacity-40 text-ink-muted' : 'opacity-0'
          }`}
        />
        <Moon
          className={`w-3 h-3 transition-opacity duration-200 ${
            isDark ? 'opacity-0' : 'opacity-40 text-ink-muted'
          }`}
        />
      </span>

      {/* Sliding thumb with rotating Sun <-> Moon crossfade */}
      <span
        aria-hidden="true"
        className={`absolute top-1 left-1 w-[22px] h-[22px] rounded-full bg-surface border border-line-strong shadow-xs flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark ? 'translate-x-[22px]' : 'translate-x-0'
        }`}
      >
        <Sun
          className={`w-3 h-3 absolute text-accent transition-all duration-300 ease-out ${
            isDark
              ? 'opacity-0 rotate-90 scale-50'
              : 'opacity-100 rotate-0 scale-100'
          }`}
        />
        <Moon
          className={`w-3 h-3 absolute text-accent transition-all duration-300 ease-out ${
            isDark
              ? 'opacity-100 rotate-0 scale-100'
              : 'opacity-0 -rotate-90 scale-50'
          }`}
        />
      </span>
    </button>
  );
}
