'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { GithubIcon } from '@/components/ui/icons';
import {
  caseStudies,
  liveDeploymentCount,
  projectCategories,
  totalShowcaseCount,
  type ProjectCaseStudy,
  type ProjectCategory,
} from '@/lib/data';
import { ProjectDrawer } from '@/components/project-drawer';
import { SpotlightCard } from '@/components/spotlight-card';
import { LiveBadge } from '@/components/live-badge';
import { Tilt3DCard } from '@/components/tilt-3d-card';
import { InteractivePipeline } from '@/components/interactive-pipeline';

function getCategoryCount(category: ProjectCategory): number {
  if (category === 'All') return caseStudies.length;
  if (category === 'Live Demos') return caseStudies.filter((p) => Boolean(p.liveUrl)).length;
  return caseStudies.filter((p) => p.category === category).length;
}

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);

  // Allow CommandPalette (⌘K) and Skills proof badges to open any project's Case Study drawer
  useEffect(() => {
    const onOpenProject = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const found = caseStudies.find((p) => p.id === id);
      if (found) setSelectedProject(found);
    };
    window.addEventListener('portfolio:open-project', onOpenProject);
    return () => window.removeEventListener('portfolio:open-project', onOpenProject);
  }, []);

  const filtered =
    activeCategory === 'All'
      ? caseStudies
      : activeCategory === 'Live Demos'
        ? caseStudies.filter((p) => Boolean(p.liveUrl))
        : caseStudies.filter((p) => p.category === activeCategory);

  const tier1 = filtered.filter((p) => p.tier === 1);
  const tier2 = filtered.filter((p) => p.tier === 2);

  return (
    <section
      id="projects"
      className="relative w-full py-14 sm:py-24 lg:py-32 bg-canvas/86 border-t border-line scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10 sm:space-y-14">
        {/* Section Header + Filter Bar with Dynamic Counts */}
        <div className="space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-[13px] font-medium text-accent">
              Selected Systems · {totalShowcaseCount} Curated ({liveDeploymentCount} Live)
            </p>
            <h2 className="font-semibold text-ink text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
              Selected Systems
            </h2>
            <p className="text-[15px] sm:text-base text-ink-secondary leading-[1.6] max-w-[60ch]">
              Three flagship architectures with interactive 5-stage pipelines, followed by three focused secondary systems. Select any card for trade-offs, design decisions, and source code.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex items-center gap-4 sm:gap-7 overflow-x-auto pb-0 border-b border-line no-scrollbar"
          >
            {projectCategories.map((cat) => {
              const active = activeCategory === cat;
              const count = getCategoryCount(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative pb-3.5 inline-flex items-center gap-2 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                    active ? 'text-ink font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="relative inline-flex w-2.5 h-2.5 items-center justify-center shrink-0"
                  >
                    {active ? (
                      <motion.span
                        layoutId="project-filter-dot"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]"
                      />
                    ) : (
                      <span className="text-[10px] leading-none text-ink-muted/70">
                        ◇
                      </span>
                    )}
                  </span>
                  <span>{cat}</span>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {count}
                  </span>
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

        {/* Tier 1: Flagship Systems (Full preview + 5-stage pipeline + Architecture / Guardrail / Outcome bullets) */}
        {tier1.length > 0 && (
          <div className="space-y-6">
            {tier1.map((project, idx) => {
              const isElevatedFeature = idx === 0;
              return (
                <Tilt3DCard key={project.id} maxTilt={4} perspective={1100}>
                  <SpotlightCard
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open full case study for ${project.title}`}
                    className={`group rounded-3xl border border-line cursor-pointer focus-visible:outline-2 focus-visible:outline-accent ${
                      isElevatedFeature ? 'bg-elevated' : 'bg-surface'
                    }`}
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 p-5 sm:p-8 lg:p-11 items-stretch">
                      {/* Left: Story + Structured 3-Part Engineering Bullets + Actions */}
                      <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                            {project.liveUrl ? (
                              <LiveBadge tone="live" label="Live Demo" className="font-semibold" />
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-accent-soft text-accent text-[11px] font-mono font-semibold">
                                Tier 1 System
                              </span>
                            )}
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

                          <ul className="space-y-2.5 pt-1 text-[13px] text-ink-secondary leading-relaxed">
                            {project.structuredBullets.map((bullet) => (
                              <li key={bullet.label} className="space-x-1.5">
                                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-accent">
                                  {bullet.label}:
                                </span>
                                <span>{bullet.text}</span>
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
                              className="cta-sheen btn-press group/cta inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text hover:opacity-95 text-xs font-semibold whitespace-nowrap active:scale-[0.98]"
                            >
                              <ExternalLink className="relative z-10 w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                              <span className="relative z-10">Open Live Demo</span>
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

                      {/* Right: Editorial Preview Visual + Interactive 5-Stage Pipeline */}
                      <div className="lg:col-span-6 flex flex-col justify-between gap-5">
                        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-surface border border-line shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-lg">
                          <img
                            src={project.previewImage}
                            alt={`${project.title} interface preview`}
                            referrerPolicy="no-referrer"
                            loading="eager"
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        </div>

                        <InteractivePipeline project={project} />
                      </div>
                    </div>
                  </SpotlightCard>
                </Tilt3DCard>
              );
            })}
          </div>
        )}

        {/* Tier 2: Compact, Balanced 3-Card Secondary Grid */}
        {tier2.length > 0 && (
          <div className={tier1.length > 0 ? 'pt-8 border-t border-line space-y-6' : 'space-y-6'}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
                Additional Engineering Systems
              </h3>
              <span className="text-xs font-mono text-ink-muted">
                Research · Security · Offline-First Web
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {tier2.map((project) => (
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
                  aria-label={`Open case study for ${project.title}`}
                  className="group flex flex-col h-full rounded-2xl bg-surface border border-line overflow-hidden cursor-pointer hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <div className="relative w-full aspect-[16/9] overflow-hidden bg-elevated border-b border-line">
                    <img
                      src={project.previewImage}
                      alt={`${project.title} interface preview`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    {project.badge && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md border border-line text-[10.5px] font-mono font-semibold text-ink">
                        {project.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col flex-1 justify-between p-5 sm:p-6 gap-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-ink-muted">
                        <span className="truncate">{project.category}</span>
                        <span className="tabular-nums shrink-0">{project.year}</span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-xl font-semibold tracking-[-0.025em] text-ink group-hover:text-accent transition-colors">
                          {project.title}
                        </h4>
                        <p className="text-xs font-medium text-accent">
                          {project.tagline}
                        </p>
                      </div>

                      <p className="text-[13px] text-ink-secondary leading-relaxed line-clamp-3">
                        {project.summary}
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-line">
                      <p className="text-[11px] font-mono text-ink-muted truncate">
                        {project.techPreview.join(' · ')}
                      </p>

                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink group-hover:text-accent whitespace-nowrap">
                          <span>Case Study</span>
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>

                        <div className="flex items-center gap-3">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-live hover:underline whitespace-nowrap"
                            >
                              <span>Live</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`${project.title} source on GitHub`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap"
                          >
                            <GithubIcon className="w-3.5 h-3.5" />
                            <span>Source</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>
        )}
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
