import Link from 'next/link';
import { ArrowUpRight, Download, Mail } from 'lucide-react';
import {
  educationAndLeadership,
  recognitionItems,
  recruiterProfile,
  siteConfig,
} from '@/lib/data';
import { SpotlightCard } from '@/components/spotlight-card';
import { ScrollReveal3D } from '@/components/scroll-reveal-3d';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative w-full py-14 sm:py-24 lg:py-32 bg-canvas/86 border-t border-line scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12 sm:space-y-20">
        <div className="max-w-3xl space-y-3">
          <p className="text-[13px] font-medium text-accent">
            Recognition &amp; Education
          </p>
          <h2 className="font-semibold text-ink text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
            Proven in the field.
          </h2>
          <p className="text-[15px] sm:text-base text-ink-secondary leading-[1.6] max-w-[56ch]">
            Highlights from state-level research, national hackathons, academic training, and campus leadership.
          </p>
        </div>

        {/* Clean 3-Column Recognition Spotlight Row with 3D Scroll Reveal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recognitionItems.map((item, idx) => (
            <ScrollReveal3D key={item.id} delay={idx * 0.08} className="h-full">
              <SpotlightCard className="h-full p-7 sm:p-8 rounded-2xl bg-surface border border-line hover:-translate-y-0.5">
                <div className="flex flex-col space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-accent">
                      {item.period}
                    </p>
                    <div className="font-semibold text-3xl sm:text-4xl tracking-[-0.04em] text-ink tabular-nums">
                      {item.metric}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-ink-muted">
                      {item.subtitle}
                    </p>
                  </div>

                  <p className="text-sm text-ink-secondary leading-[1.65]">
                    {item.description}
                  </p>
                </div>
              </SpotlightCard>
            </ScrollReveal3D>
          ))}
        </div>

        {/* Full-Width Education & Leadership Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-line pt-12">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-mono text-accent tabular-nums">
              Education · {educationAndLeadership.period}
            </p>

            <h3 className="font-semibold text-2xl sm:text-3xl tracking-[-0.03em] text-ink leading-tight">
              {educationAndLeadership.degree}
            </h3>

            <p className="text-sm sm:text-base font-medium text-ink">
              {educationAndLeadership.college}
            </p>

            <p className="text-sm text-ink-secondary leading-[1.65] max-w-[58ch]">
              {educationAndLeadership.focus}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h4 className="text-xs font-mono text-ink-muted">
              Campus Leadership &amp; Activities
            </h4>
            <ul className="divide-y divide-line">
              {educationAndLeadership.roles.map((role) => (
                <li
                  key={role}
                  className="py-3 first:pt-0 last:pb-0 text-sm font-medium text-ink"
                >
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recruiter Quick Brief & Instant Resume CTA */}
        <SpotlightCard
          as="div"
          className="rounded-3xl bg-elevated border border-line p-7 sm:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-accent">
                <span className="inline-flex items-center gap-1.5 text-live font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-live" aria-hidden="true" />
                  Recruiter Brief
                </span>
                <span aria-hidden="true" className="text-ink-muted">·</span>
                <span className="text-ink-secondary">{recruiterProfile.availability}</span>
              </div>

              <h3 className="font-semibold text-2xl sm:text-3xl tracking-[-0.03em] text-ink leading-tight text-balance">
                {recruiterProfile.headline}
              </h3>

              <p className="text-sm text-ink-secondary leading-[1.6] max-w-[64ch]">
                {recruiterProfile.coreLanguages} · Targeting {recruiterProfile.targetRoles.join(', ')}.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap lg:justify-end items-center gap-3">
              <Link
                href={siteConfig.resumePath}
                className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text hover:opacity-90 text-xs font-semibold whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>View / Print Resume</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href={`mailto:${siteConfig.email}`}
                className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-surface border border-line hover:border-line-strong text-ink text-xs font-medium whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
