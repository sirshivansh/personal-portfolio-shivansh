'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { GithubIcon } from '@/components/ui/icons';
import { LiveMumbaiClock } from '@/components/live-mumbai-clock';
import { SpotlightCard } from '@/components/spotlight-card';
import { LiveBadge } from '@/components/live-badge';
import { HeroConstellation } from '@/components/hero-constellation';
import { siteConfig } from '@/lib/data';

const CORE_FOCUS = [
  { label: 'Backend', value: 'Java · Fastify · PostgreSQL' },
  { label: 'AI Systems', value: 'Guarded LLMs · EEG CNN · NLP' },
  { label: 'Cloud & Mobile', value: 'AWS Serverless · Kotlin' },
];

export function CommandCenter() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollIdx, setScrollIdx] = useState(0);

  // Rotate through CrowdSense AI → PayRecover AI → VoteRoute sequentially as user scrolls through this section
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Progress from 0 when section enters lower viewport to 1 when top passes upper viewport
      const progress = Math.max(
        0,
        Math.min(1, (vh * 0.85 - rect.top) / Math.max(1, vh * 0.85 + rect.height * 0.35))
      );
      const next = progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2;
      setScrollIdx(next);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="command-center"
      aria-label="Engineering command center"
      className="relative w-full py-20 sm:py-28 bg-canvas border-t border-line overflow-hidden scroll-mt-20"
    >
      {/* Subtle atmospheric electric-blue / violet glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-1/4 w-[520px] h-[360px] opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(139, 92, 246, 0.14) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 72%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
              Command Center
            </p>
            <h2 className="font-display font-semibold text-ink text-[clamp(2rem,3.8vw,3.15rem)] leading-[1.04] tracking-[-0.035em] text-balance">
              Live context &amp; focus.
            </h2>
          </div>
          <LiveMumbaiClock />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive 3-System Constellation (scroll-rotates + click/touch inspect) */}
          <SpotlightCard
            as="div"
            className="lg:col-span-5 rounded-3xl bg-surface border border-line p-5 sm:p-6 flex flex-col justify-between"
          >
            <HeroConstellation scrollIndex={scrollIdx} />
          </SpotlightCard>

          {/* Right Bento Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <SpotlightCard
              as="div"
              className="rounded-3xl bg-surface border border-line p-6 flex flex-col justify-center gap-3"
            >
              <LiveBadge
                tone="live"
                label="Internships & '27 Grad Roles"
                className="text-xs font-semibold"
              />
              <p className="text-sm text-ink-secondary leading-relaxed">
                Mumbai · Remote · Hybrid
              </p>
            </SpotlightCard>

            <SpotlightCard
              as="div"
              className="rounded-3xl bg-surface border border-line p-6 flex flex-col justify-center"
            >
              <div className="flex flex-col divide-y divide-line">
                <a
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 first:pt-0 flex items-center justify-between text-sm font-medium text-ink hover:text-accent transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <GithubIcon className="w-4 h-4" />
                    <span>github.com/sirshivansh</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
                </a>
                <Link
                  href={siteConfig.resumePath}
                  className="py-2.5 flex items-center justify-between text-sm font-medium text-ink hover:text-accent transition-colors"
                >
                  <span>Resume PDF</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
                </Link>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="py-2.5 last:pb-0 flex items-center justify-between text-sm font-medium text-ink hover:text-accent transition-colors"
                >
                  <span className="truncate">{siteConfig.email}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                </a>
              </div>
            </SpotlightCard>

            <SpotlightCard
              as="div"
              className="sm:col-span-2 rounded-3xl bg-elevated/70 border border-line p-6 sm:p-7 flex items-center"
            >
              <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-5">
                {CORE_FOCUS.map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-accent">
                      {item.label}
                    </p>
                    <p className="text-sm font-medium text-ink leading-snug">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
}
