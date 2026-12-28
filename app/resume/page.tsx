'use client';

import Link from 'next/link';
import { ArrowLeft, Printer } from 'lucide-react';
import {
  caseStudies,
  educationAndLeadership,
  recognitionItems,
  siteConfig,
  skillCategories,
} from '@/lib/data';
import { ThemeToggle } from '@/components/theme-toggle';

export default function ResumePage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] py-10 px-4 sm:px-6 print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D1D1F] dark:bg-white text-white dark:text-black text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>

        <article className="bg-white dark:bg-[#111113] rounded-3xl p-8 sm:p-12 print:bg-white print:text-[#1D1D1F] print:rounded-none print:p-0 space-y-8">
          <header className="border-b border-black/[0.08] dark:border-white/[0.1] pb-6 space-y-2">
            <h1 className="font-semibold text-3xl sm:text-4xl tracking-[-0.035em] text-[#1D1D1F] dark:text-white print:text-[#1D1D1F]">
              {siteConfig.name}
            </h1>
            <p className="text-sm font-medium text-[#0071E3] dark:text-[#2997FF]">
              {siteConfig.role}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#6E6E73] dark:text-[#98989D] pt-1">
              <span>{siteConfig.location}</span>
              <span aria-hidden="true">·</span>
              <a href={`mailto:${siteConfig.email}`} className="hover:underline">
                {siteConfig.email}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                github.com/sirshivansh
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                LinkedIn
              </a>
            </div>
          </header>

          <section className="space-y-2">
            <h2 className="text-xs font-mono font-medium text-[#0071E3] dark:text-[#2997FF]">
              Education
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-white">
                {educationAndLeadership.degree} — {educationAndLeadership.college}
              </h3>
              <span className="font-mono text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums shrink-0">
                {educationAndLeadership.period}
              </span>
            </div>
            <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
              {educationAndLeadership.focus}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xs font-mono font-medium text-[#0071E3] dark:text-[#2997FF]">
              Technical Skills
            </h2>
            <div className="space-y-2 text-sm">
              {skillCategories.map((cat) => (
                <p key={cat.id} className="leading-relaxed">
                  <span className="font-semibold text-[#1D1D1F] dark:text-white">
                    {cat.title}:{' '}
                  </span>
                  <span className="text-[#6E6E73] dark:text-[#A1A1A6]">
                    {cat.skills.map((s) => s.name).join(', ')}
                  </span>
                </p>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xs font-mono font-medium text-[#0071E3] dark:text-[#2997FF]">
              Selected Engineering Projects
            </h2>
            <div className="space-y-4">
              {caseStudies.slice(0, 7).map((p) => (
                <div key={p.id} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-white">
                      {p.title}{' '}
                      <span className="font-normal text-[#6E6E73] dark:text-[#98989D]">
                        — {p.tagline}
                      </span>
                    </h3>
                    <span className="font-mono text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                      {p.year}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                    {p.summary}
                  </p>
                  <p className="text-xs font-mono text-[#6E6E73] dark:text-[#98989D]">
                    Stack: {p.techPreview.join(' · ')}
                    {p.liveUrl ? ` · Live: ${p.liveUrl}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xs font-mono font-medium text-[#0071E3] dark:text-[#2997FF]">
              Recognition &amp; Experience
            </h2>
            <div className="space-y-2.5">
              {recognitionItems.map((item) => (
                <div key={item.id} className="text-sm">
                  <span className="font-semibold text-[#1D1D1F] dark:text-white">
                    {item.title}
                  </span>{' '}
                  <span className="text-[#0071E3] dark:text-[#2997FF] font-mono text-xs">
                    ({item.period})
                  </span>
                  <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                    {item.subtitle} — {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-xs font-mono font-medium text-[#0071E3] dark:text-[#2997FF]">
              Leadership &amp; Activities
            </h2>
            <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
              {educationAndLeadership.roles.join(' · ')}
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
