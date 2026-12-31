'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Download, Mail } from 'lucide-react';
import {
  educationAndLeadership,
  recognitionItems,
  recruiterProfile,
  siteConfig,
} from '@/lib/data';
import { SpotlightCard } from '@/components/spotlight-card';
import { ScrollReveal3D } from '@/components/scroll-reveal-3d';
import { GsapReveal } from '@/components/gsap-reveal';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const TIMELINE_MILESTONES = [
  {
    year: '2023',
    label: 'Foundation',
    title: 'Started B.E. in Computer Engineering',
    detail:
      'Enrolled at Saraswati College of Engineering, University of Mumbai. Focused on DSA, OOP, DBMS, Operating Systems, and core Java.',
  },
  {
    year: '2025',
    label: 'Backend & Cloud',
    title: 'Smart Library System & AWS Serverless',
    detail:
      'Built strict MVC/DAO Java 11 backend with MySQL JDBC, SHA-256 hashing & JUnit tests, alongside event-driven AWS Lambda / API Gateway / DynamoDB apps.',
  },
  {
    year: '2025–26',
    label: 'Research',
    title: 'Aavishkar State Merit — NeuroLens',
    detail:
      'Led EEG-based deep learning research combining compact CNNs with Explainable AI saliency maps; awarded State-Level Certificate of Merit.',
  },
  {
    year: '2026',
    label: 'National Hackathons',
    title: 'PromptWars #132 / 8,000+ & HackUp Finale',
    detail:
      'Placed Top 1.6% nationally in Hack2skill & Google PromptWars (86.11% score) and served as Backend & API Lead for SecureAI during the 24-hour HackUp 2026 Grand Finale.',
  },
  {
    year: '2026–27',
    label: 'Production',
    title: '5 Live Deployments & ’27 Grad Readiness',
    detail:
      'Shipped CrowdSense AI, VoteRoute, AuraHealth AI, Footprint Lens & Pomodoro Focus live across Render & Vercel, plus FitPal (Kotlin/Compose) & PayRecover AI.',
  },
];

const BEYOND_CODING = [
  {
    title: 'Engineering Philosophy',
    copy: 'Separate probabilistic reasoning from deterministic execution—build software that stays predictable even when APIs, networks, or inputs fail.',
  },
  {
    title: 'Communication & Stage',
    copy: 'Organizing events with The Orator Society and serving as Class Representative sharpened how I explain trade-offs clearly across technical and non-technical teams.',
  },
  {
    title: 'Community & Service',
    copy: 'Volunteering with NSS and representing SoarX & LetsUpgrade on campus taught me how to lead peer initiatives and keep teams moving together.',
  },
];

export function ExperienceSection() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const lineScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section
      id="experience"
      className="relative w-full py-24 sm:py-32 bg-canvas/86 border-t border-line scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-24">
        <GsapReveal className="max-w-3xl space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
            Recognition, Timeline &amp; Education
          </p>
          <h2 className="font-display font-semibold text-ink text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
            Proven in the field.
          </h2>
          <p className="text-[15px] sm:text-base text-ink-secondary leading-[1.6] max-w-[56ch]">
            Highlights from state-level research, national hackathons, academic training, and campus leadership.
          </p>
        </GsapReveal>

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
                    <div className="font-display font-semibold text-3xl sm:text-4xl tracking-[-0.04em] text-ink tabular-nums">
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

        {/* Interactive Scroll-Driven Vertical Engineering Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-line pt-16">
          <div className="lg:col-span-4 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent-violet">
              Engineering Timeline
            </p>
            <h3 className="font-display font-semibold text-2xl sm:text-3xl tracking-[-0.03em] text-ink leading-tight text-balance">
              2023 to 2027 trajectory.
            </h3>
            <p className="text-sm text-ink-secondary leading-[1.6] max-w-[34ch]">
              Documented milestones across computer engineering coursework, research, hackathons, and deployed software.
            </p>
          </div>

          <div ref={timelineRef} className="lg:col-span-8 relative pl-8 sm:pl-10">
            {/* Static subtle rail */}
            <div
              aria-hidden="true"
              className="absolute left-[11px] top-2 bottom-2 w-px bg-line-strong/60"
            />
            {/* Animated scroll-drawn electric blue → cyan → violet progress spine */}
            <motion.div
              aria-hidden="true"
              style={
                reducedMotion
                  ? { scaleY: 1 }
                  : {
                      scaleY: lineScale,
                      background:
                        'linear-gradient(180deg, var(--accent) 0%, var(--accent-cyan) 55%, var(--accent-violet) 100%)',
                    }
              }
              className="absolute left-[11px] top-2 bottom-2 w-[2px] -ml-[0.5px] origin-top rounded-full"
            />

            <ol className="space-y-8">
              {TIMELINE_MILESTONES.map((step, idx) => (
                <GsapReveal key={step.year + step.label} delay={idx * 0.05} y={16}>
                  <li className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-8 sm:-left-10 top-1.5 w-3 h-3 rounded-full bg-canvas border-2 border-accent shadow-[0_0_12px_var(--accent)]"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <span className="text-accent font-semibold tabular-nums">
                          {step.year}
                        </span>
                        <span aria-hidden="true" className="text-ink-muted">·</span>
                        <span className="text-ink-muted uppercase tracking-[0.06em]">
                          {step.label}
                        </span>
                      </div>
                      <h4 className="text-base sm:text-lg font-semibold text-ink tracking-[-0.02em]">
                        {step.title}
                      </h4>
                      <p className="text-sm text-ink-secondary leading-[1.6] max-w-[60ch]">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                </GsapReveal>
              ))}
            </ol>
          </div>
        </div>

        {/* Education & Leadership Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-line pt-14">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-mono text-accent tabular-nums">
              Education · {educationAndLeadership.period}
            </p>

            <h3 className="font-display font-semibold text-2xl sm:text-3xl tracking-[-0.03em] text-ink leading-tight">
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

        {/* Beyond Coding — Authentic Philosophy & Community */}
        <div className="border-t border-line pt-14 space-y-8">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
              Beyond Coding
            </p>
            <h3 className="font-display font-semibold text-2xl sm:text-3xl tracking-[-0.03em] text-ink">
              How I think &amp; collaborate.
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BEYOND_CODING.map((item, idx) => (
              <GsapReveal key={item.title} delay={idx * 0.06} y={14}>
                <div className="space-y-2 border-t border-line-strong/60 pt-5">
                  <h4 className="text-base font-semibold text-ink tracking-[-0.015em]">
                    {item.title}
                  </h4>
                  <p className="text-sm text-ink-secondary leading-[1.65]">
                    {item.copy}
                  </p>
                </div>
              </GsapReveal>
            ))}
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

              <h3 className="font-display font-semibold text-2xl sm:text-3xl tracking-[-0.03em] text-ink leading-tight text-balance">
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
