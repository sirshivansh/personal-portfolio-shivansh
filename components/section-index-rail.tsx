'use client';

import { useEffect, useState } from 'react';
import { useSmoothScroll } from '@/components/smooth-scroll-provider';

const CHAPTERS = [
  { id: 'home', num: '01', label: 'Hero' },
  { id: 'projects', num: '02', label: 'Work' },
  { id: 'skills', num: '03', label: 'Skills' },
  { id: 'experience', num: '04', label: 'Proof' },
  { id: 'github', num: '05', label: 'GitHub' },
  { id: 'contact', num: '06', label: 'Contact' },
] as const;

export function SectionIndexRail() {
  const [activeId, setActiveId] = useState<string>('home');
  const [visible, setVisible] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      setVisible(y > 260);

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollPct(Math.round(Math.max(0, Math.min(1, y / maxScroll)) * 100));

      const marker = y + window.innerHeight * 0.38;
      let current: string = 'home';

      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) current = ch.id;
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80
      ) {
        current = 'contact';
      }

      setActiveId(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <aside
      aria-label="Page chapters"
      className={`group/rail no-print hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2.5 transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {CHAPTERS.map((ch) => {
        const active = activeId === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() =>
              scrollTo(`#${ch.id}`, {
                offset: ch.id === 'home' ? 0 : -72,
                duration: 0.95,
              })
            }
            aria-label={`Jump to ${ch.label}`}
            aria-current={active ? 'true' : undefined}
            className="group flex items-center gap-2 py-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent rounded"
          >
            <span
              className={`font-mono text-[10px] tracking-[0.04em] uppercase tabular-nums transition-all duration-200 ${
                active
                  ? 'opacity-100 translate-x-0 text-accent font-semibold'
                  : 'opacity-0 translate-x-1.5 text-ink-muted group-hover:opacity-100 group-hover:translate-x-0'
              }`}
            >
              {ch.num} // {ch.label}
              {active && (
                <span className="hidden group-hover/rail:inline text-ink-muted font-normal">
                  {' '}
                  · {String(scrollPct).padStart(2, '0')}%
                </span>
              )}
            </span>
            <span
              className={`h-[2px] rounded-full transition-all duration-200 ${
                active
                  ? 'w-6 bg-accent'
                  : 'w-2.5 bg-line-strong group-hover:w-5 group-hover:bg-ink-secondary'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
