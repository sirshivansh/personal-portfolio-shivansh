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

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(
    null
  );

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
      className="relative w-full py-24 sm:py-32 bg-[#F5F5F7] dark:bg-[#0C0C0E] border-t border-black/[0.06] dark:border-white/[0.08] scroll-mt-14 lg:scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
        {/* Section Header + Minimalist Underline Filter Bar */}
        <div className="space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-[13px] font-medium text-[#0071E3] dark:text-[#2997FF]">
              Selected Work · Live Demos First
            </p>
            <h2 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] tracking-[-0.04em] text-balance">
              Built to ship. Engineered to last.
            </h2>
            <p className="text-[15px] sm:text-base text-[#6E6E73] dark:text-[#98989D] leading-[1.6] max-w-[60ch]">
              Running deployments appear first so you can try them live. Select any project for system architecture diagrams, design trade-offs, and source code.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex items-center gap-1 sm:gap-6 overflow-x-auto pb-0 border-b border-black/[0.08] dark:border-white/[0.1] no-scrollbar"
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
                  className={`relative pb-3.5 px-2 sm:px-0 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#1D1D1F] dark:text-white'
                      : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
                  }`}
                >
                  {cat}
                  {active && (
                    <motion.span
                      layoutId="project-filter-line"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#1D1D1F] dark:bg-white"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Flagship Live Demos: Architectural Wide Rows */}
        {flagships.length > 0 && (
          <div className="space-y-6">
            {flagships.map((project, idx) => {
              const isDark = idx === 0;
              return (
                <article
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
                  className={`group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 p-7 sm:p-10 lg:p-12 rounded-3xl transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0071E3] ${
                    isDark
                      ? 'bg-[#0A0A0C] dark:bg-[#141416] text-white'
                      : 'bg-white dark:bg-[#141416] text-[#1D1D1F] dark:text-[#F5F5F7]'
                  }`}
                >
                  {/* Left: Story + Actions */}
                  <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div
                        className={`flex flex-wrap items-center gap-2 text-xs font-medium ${
                          isDark ? 'text-[#98989D]' : 'text-[#6E6E73] dark:text-[#98989D]'
                        }`}
                      >
                        <span className={isDark ? 'text-[#30D158]' : 'text-[#1F8A3A] dark:text-[#30D158]'}>
                          Live Demo
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.year}</span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-semibold text-3xl sm:text-4xl leading-[1.06] tracking-[-0.035em]">
                          {project.title}
                        </h3>
                        <p
                          className={`text-sm font-medium ${
                            isDark ? 'text-[#2997FF]' : 'text-[#0071E3] dark:text-[#2997FF]'
                          }`}
                        >
                          {project.tagline}
                        </p>
                      </div>

                      <p
                        className={`text-[15px] leading-[1.6] ${
                          isDark ? 'text-[#A1A1A6]' : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                        }`}
                      >
                        {project.summary}
                      </p>

                      <ul
                        className={`space-y-2 pt-1 text-[13px] ${
                          isDark ? 'text-[#D2D2D7]' : 'text-[#1D1D1F]/80 dark:text-[#D2D2D7]'
                        }`}
                      >
                        {project.features.slice(0, 3).map((feat) => (
                          <li key={feat} className="flex items-baseline gap-2.5">
                            <span
                              className={`font-mono text-xs shrink-0 ${
                                isDark ? 'text-[#2997FF]' : 'text-[#0071E3] dark:text-[#2997FF]'
                              }`}
                              aria-hidden="true"
                            >
                              —
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap ${
                            isDark
                              ? 'bg-white text-black'
                              : 'bg-[#1D1D1F] dark:bg-white text-white dark:text-black'
                          }`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open Live Demo</span>
                        </a>
                      )}

                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isDark
                            ? 'text-white/90 group-hover:text-[#2997FF]'
                            : 'text-[#1D1D1F] dark:text-white group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF]'
                        }`}
                      >
                        <span>Read Case Study</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`${project.title} on GitHub`}
                        className={`ml-auto inline-flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          isDark
                            ? 'text-[#98989D] hover:text-white'
                            : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
                        }`}
                      >
                        <GithubIcon className="w-4 h-4" />
                        <span className="hidden sm:inline">Source</span>
                      </a>
                    </div>
                  </div>

                  {/* Right: Clean Architectural Pipeline Preview (no card clutter) */}
                  <div
                    className={`lg:col-span-6 lg:border-l flex flex-col justify-center space-y-5 lg:pl-10 ${
                      isDark
                        ? 'lg:border-white/[0.1]'
                        : 'lg:border-black/[0.08] dark:lg:border-white/[0.1]'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-mono ${
                        isDark ? 'text-[#98989D]' : 'text-[#6E6E73] dark:text-[#98989D]'
                      }`}
                    >
                      System Pipeline · {project.architectureFlow.length} Stages
                    </div>

                    <ol className="divide-y divide-current/[0.08]">
                      {project.architectureFlow.map((node, stepIdx) => (
                        <li
                          key={node.label}
                          className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-baseline gap-3 min-w-0">
                            <span
                              className={`font-mono text-[11px] tabular-nums shrink-0 ${
                                node.highlight
                                  ? isDark
                                    ? 'text-[#2997FF]'
                                    : 'text-[#0071E3] dark:text-[#2997FF]'
                                  : isDark
                                    ? 'text-[#6E6E73]'
                                    : 'text-[#86868B]'
                              }`}
                            >
                              0{stepIdx + 1}
                            </span>
                            <span className="text-sm font-semibold tracking-[-0.01em] truncate">
                              {node.label}
                            </span>
                          </div>
                          <span
                            className={`text-xs text-right shrink-0 ${
                              isDark ? 'text-[#98989D]' : 'text-[#6E6E73] dark:text-[#98989D]'
                            }`}
                          >
                            {node.sublabel}
                          </span>
                        </li>
                      ))}
                    </ol>

                    <div
                      className={`pt-2 flex items-center gap-2 text-xs font-mono ${
                        isDark ? 'text-[#86868B]' : 'text-[#6E6E73] dark:text-[#98989D]'
                      }`}
                    >
                      <span>{project.techPreview.join(' · ')}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Secondary Projects: Clean 2-Column Editorial Index */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {standardCards.map((project) => (
            <article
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
              className="group flex flex-col justify-between p-7 sm:p-8 rounded-2xl bg-white dark:bg-[#141416] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0071E3]"
            >
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                  {project.liveUrl && (
                    <>
                      <span className="text-[#1F8A3A] dark:text-[#30D158] font-semibold">
                        Live Demo
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span className="text-[#0071E3] dark:text-[#2997FF]">
                    {project.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-semibold text-[22px] text-[#1D1D1F] dark:text-[#F5F5F7] leading-snug tracking-[-0.025em]">
                    {project.title}
                  </h3>
                  <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                    {project.tagline}
                  </p>
                </div>

                <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-[1.6]">
                  {project.summary}
                </p>

                <ul className="space-y-1.5 pt-1 text-[13px] text-[#1D1D1F]/80 dark:text-[#D2D2D7]">
                  {project.features.slice(0, 2).map((feat) => (
                    <li key={feat} className="flex items-baseline gap-2">
                      <span
                        className="font-mono text-xs text-[#0071E3] dark:text-[#2997FF] shrink-0"
                        aria-hidden="true"
                      >
                        —
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <p className="pt-1 text-[11px] font-mono text-[#6E6E73] dark:text-[#98989D]">
                  {project.techPreview.join(' · ')}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0071E3] dark:text-[#2997FF] hover:underline whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Live Demo</span>
                    </a>
                  )}

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D1D1F] dark:text-white group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF] transition-colors whitespace-nowrap">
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
                  className="inline-flex items-center gap-1.5 text-xs text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
                >
                  <GithubIcon className="w-4 h-4" />
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Quiet GitHub Index */}
        <div className="pt-8 border-t border-black/[0.08] dark:border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-xs font-mono text-[#6E6E73] dark:text-[#98989D] shrink-0">
            Also on GitHub
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {moreRepositories.map((repo) => (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm text-[#6E6E73] dark:text-[#98989D] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors whitespace-nowrap"
              >
                <span className="font-semibold text-[#1D1D1F] dark:text-white group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF]">
                  {repo.name}
                </span>
                <span className="text-xs">· {repo.detail}</span>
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
