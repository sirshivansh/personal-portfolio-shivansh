'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { GithubIcon } from '@/components/ui/icons';
import {
  caseStudies,
  moreRepositories,
  projectCategories,
  type ProjectCaseStudy,
  type ProjectCategory,
} from '@/lib/data';
import { ProjectDrawer } from '@/components/project-drawer';
import { SpotlightCard } from '@/components/spotlight-card';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(
    null
  );
  const reducedMotion = useReducedMotion();

  const filtered =
    activeCategory === 'All'
      ? caseStudies
      : activeCategory === 'Live Demos'
        ? caseStudies.filter((p) => Boolean(p.liveUrl))
        : caseStudies.filter((p) => p.category === activeCategory);

  const showFlagshipRow = activeCategory === 'All';
  const flagships = showFlagshipRow ? filtered.filter((p) => p.flagship) : [];
  const standardCards = showFlagshipRow
    ? filtered.filter((p) => !p.flagship)
    : filtered;

  return (
    <section
      id="projects"
      className="relative w-full py-24 sm:py-32 bg-canvas border-t border-line scroll-mt-14 lg:scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
        {/* Section Header + Smooth Spring Underline Filter Bar */}
        <div className="space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-[13px] font-medium text-accent">
              Selected Work · Live Demos First
            </p>
            <h2 className="font-semibold text-ink text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
              Built to ship. Engineered to last.
            </h2>
            <p className="text-[15px] sm:text-base text-ink-secondary leading-[1.6] max-w-[60ch]">
              Running deployments appear first so you can try them live. Select any project for system architecture diagrams, design trade-offs, and source code.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex items-center gap-1 sm:gap-6 overflow-x-auto pb-0 border-b border-line no-scrollbar"
          >
            {projectCategories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative pb-3.5 px-2.5 sm:px-0 text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent ${
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {cat}
                  {active && (
                    <motion.span
                      layoutId="project-filter-line"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-accent rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Flagship Live Demos: Architectural Wide Spotlight Showcases + Editorial Visuals */}
        {flagships.length > 0 && (
          <div className="space-y-6">
            {flagships.map((project, idx) => {
              const isElevatedFeature = idx === 0;
              return (
                <SpotlightCard
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open full details for ${project.title}`}
                  className={`group rounded-3xl border border-line hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent ${
                    isElevatedFeature ? 'bg-elevated' : 'bg-surface'
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 p-7 sm:p-10 lg:p-11 items-stretch">
                    {/* Left: Story + Actions */}
                    <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                          <span className="text-live font-semibold">
                            Live Demo
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{project.year}</span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="font-semibold text-ink text-3xl sm:text-4xl leading-[1.06] tracking-[-0.035em]">
                            {project.title}
                          </h3>
                          <p className="text-sm font-medium text-accent">
                            {project.tagline}
                          </p>
                        </div>

                        <p className="text-[15px] text-ink-secondary leading-[1.6]">
                          {project.summary}
                        </p>

                        <ul className="space-y-2 pt-1 text-[13px] text-ink-secondary">
                          {project.features.slice(0, 3).map((feat) => (
                            <li key={feat} className="flex items-baseline gap-2.5">
                              <span
                                className="font-mono text-xs text-accent shrink-0"
                                aria-hidden="true"
                              >
                                —
                              </span>
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>

                        <p className="pt-2 text-[11px] font-mono text-ink-muted">
                          {project.techPreview.join(' · ')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-line">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="btn-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text hover:opacity-90 text-xs font-semibold whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Open Live Demo</span>
                          </a>
                        )}

                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink group-hover:text-accent whitespace-nowrap">
                          <span>Read Case Study</span>
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>

                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`${project.title} on GitHub`}
                          className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap"
                        >
                          <GithubIcon className="w-4 h-4" />
                          <span className="hidden sm:inline">Source</span>
                        </a>
                      </div>
                    </div>

                    {/* Right: Editorial Preview Visual + Compact Staggered Pipeline */}
                    <div className="lg:col-span-6 flex flex-col justify-between gap-5">
                      {project.previewImage && (
                        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-surface border border-line">
                          <img
                            src={project.previewImage}
                            alt={`${project.title} interface preview`}
                            referrerPolicy="no-referrer"
                            loading="eager"
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                      )}

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
                          <span>System Pipeline · {project.architectureFlow.length} Stages</span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-accent" />
                        </div>

                        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                          {project.architectureFlow.map((node, stepIdx) => (
                            <motion.li
                              key={node.label}
                              initial={reducedMotion ? undefined : { opacity: 0, y: 10 }}
                              whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                              viewport={{ once: true, amount: 0.35 }}
                              transition={{
                                duration: 0.38,
                                delay: stepIdx * 0.05,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className={`p-2.5 rounded-xl border text-left transition-colors hover:border-line-strong hover:bg-accent-soft ${
                                node.highlight
                                  ? 'bg-surface border-line-strong'
                                  : 'bg-surface/70 border-line'
                              }`}
                            >
                              <div
                                className={`font-mono text-[10px] tabular-nums mb-0.5 ${
                                  node.highlight ? 'text-accent font-semibold' : 'text-ink-muted'
                                }`}
                              >
                                0{stepIdx + 1}
                              </div>
                              <div className="text-[11px] font-semibold text-ink leading-tight truncate">
                                {node.label}
                              </div>
                            </motion.li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}

        {/* Secondary Projects: Cursor-Tracking Spotlight Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {standardCards.map((project) => (
            <SpotlightCard
              key={project.id}
              onClick={() => setSelectedProject(project)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedProject(project);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Open full details for ${project.title}`}
              className="group p-6 sm:p-7 rounded-2xl bg-surface border border-line hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
            >
              <div className="space-y-4">
                {project.previewImage && (
                  <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-elevated border border-line">
                    <img
                      src={project.previewImage}
                      alt={`${project.title} interface preview`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                    {project.liveUrl && (
                      <>
                        <span className="text-live font-semibold">
                          Live Demo
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span className="text-accent">
                      {project.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{project.year}</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-semibold text-[22px] text-ink leading-snug tracking-[-0.025em]">
                      {project.title}
                    </h3>
                    <p className="text-xs font-medium text-ink-muted">
                      {project.tagline}
                    </p>
                  </div>

                  <p className="text-sm text-ink-secondary leading-[1.6]">
                    {project.summary}
                  </p>

                  <ul className="space-y-1.5 pt-1 text-[13px] text-ink-secondary">
                    {project.features.slice(0, 2).map((feat) => (
                      <li key={feat} className="flex items-baseline gap-2">
                        <span
                          className="font-mono text-xs text-accent shrink-0"
                          aria-hidden="true"
                        >
                          —
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="pt-1 text-[11px] font-mono text-ink-muted">
                    {project.techPreview.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-line flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover hover:underline whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Live Demo</span>
                    </a>
                  )}

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink group-hover:text-accent whitespace-nowrap">
                    <span>Case Study</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>

                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${project.title} GitHub repository`}
                  className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink"
                >
                  <GithubIcon className="w-4 h-4" />
                </a>
              </div>
            </SpotlightCard>
          ))}
        </div>

        {/* Quiet GitHub Index */}
        <div className="pt-8 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-xs font-mono text-ink-muted shrink-0">
            Also on GitHub
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {moreRepositories.map((repo) => (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm text-ink-secondary hover:text-accent whitespace-nowrap"
              >
                <span className="font-semibold text-ink group-hover:text-accent">
                  {repo.name}
                </span>
                <span className="text-xs text-ink-muted">· {repo.detail}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <ProjectDrawer
        project={selectedProject}
        allProjects={caseStudies}
        onClose={() => setSelectedProject(null)}
        onSelect={(project) => setSelectedProject(project)}
      />
    </section>
  );
}
