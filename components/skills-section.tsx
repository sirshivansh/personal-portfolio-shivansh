'use client';

import { ArrowUpRight } from 'lucide-react';
import { skillDomains } from '@/lib/data';
import { useSmoothScroll } from '@/components/smooth-scroll-provider';

export function SkillsSection() {
  const { scrollTo } = useSmoothScroll();

  const handleOpenProject = (projectId: string) => {
    const target = document.getElementById('projects');
    if (target) {
      scrollTo(target, { offset: -72, duration: 0.75 });
    }
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: projectId }));
    }, 180);
  };

  return (
    <section
      id="skills"
      className="relative w-full py-14 sm:py-24 lg:py-32 bg-surface/86 border-t border-line scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10 sm:space-y-14">
        <div className="max-w-3xl space-y-3">
          <p className="text-[13px] font-medium text-accent">
            Skills &amp; Engineering Matrix
          </p>
          <h2 className="font-semibold text-ink text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
            Core stack, backed by shipped systems.
          </h2>
          <p className="text-[15px] sm:text-base text-ink-secondary leading-[1.6] max-w-[60ch]">
            Organized by engineering domain. Proof links open the exact case study or repository where each technology runs.
          </p>
        </div>

        {/* 2x2 Scannable Engineering Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {skillDomains.map((domain, idx) => (
            <div
              key={domain.id}
              className="rounded-2xl bg-canvas border border-line p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2 border-b border-line pb-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-ink">
                    {domain.title}
                  </h3>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <p className="text-[13px] text-ink-secondary leading-relaxed">
                  {domain.description}
                </p>
              </div>

              <ul className="divide-y divide-line/70">
                {domain.items.map((item) => (
                  <li
                    key={item.name}
                    className="py-2.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"
                  >
                    <span className="text-sm font-medium text-ink">
                      {item.name}
                    </span>

                    {item.projectLabel && item.projectId && (
                      <button
                        type="button"
                        onClick={() => handleOpenProject(item.projectId!)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white text-[11px] font-mono font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <span>→ {item.projectLabel}</span>
                      </button>
                    )}

                    {item.projectLabel && !item.projectId && item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-elevated border border-line text-ink-secondary hover:text-accent hover:border-accent/50 text-[11px] font-mono font-medium transition-colors whitespace-nowrap"
                      >
                        <span>→ {item.projectLabel}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
