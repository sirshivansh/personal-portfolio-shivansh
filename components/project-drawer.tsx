'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  X,
} from 'lucide-react';
import { GithubIcon } from '@/components/ui/icons';
import type { ProjectCaseStudy } from '@/lib/data';

interface ProjectDrawerProps {
  project: ProjectCaseStudy | null;
  allProjects: ProjectCaseStudy[];
  onClose: () => void;
  onSelect: (project: ProjectCaseStudy) => void;
}

export function ProjectDrawer({
  project,
  allProjects,
  onClose,
  onSelect,
}: ProjectDrawerProps) {
  useEffect(() => {
    if (!project) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        const idx = allProjects.findIndex((p) => p.id === project.id);
        const next = allProjects[(idx + 1) % allProjects.length];
        if (next) onSelect(next);
      } else if (e.key === 'ArrowLeft') {
        const idx = allProjects.findIndex((p) => p.id === project.id);
        const prev = allProjects[(idx - 1 + allProjects.length) % allProjects.length];
        if (prev) onSelect(prev);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, allProjects, onClose, onSelect]);

  const currentIdx = project
    ? allProjects.findIndex((p) => p.id === project.id)
    : -1;
  const prevProject =
    currentIdx >= 0
      ? allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length]
      : null;
  const nextProject =
    currentIdx >= 0
      ? allProjects[(currentIdx + 1) % allProjects.length]
      : null;

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-md"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="relative z-10 w-full max-w-3xl h-full bg-white dark:bg-[#0A0A0C] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-2xl flex flex-col border-l border-black/[0.08] dark:border-white/[0.1] overflow-hidden"
          >
            <div className="shrink-0 flex items-center justify-between gap-4 px-6 sm:px-8 h-16 border-b border-black/[0.08] dark:border-white/[0.1] bg-white/90 dark:bg-[#0A0A0C]/90 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6E6E73] dark:text-[#98989D] min-w-0 truncate">
                <span className="text-[#0071E3] dark:text-[#2997FF] font-semibold">
                  {project.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{project.year}</span>
                {project.liveUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#1F8A3A] dark:text-[#30D158] font-semibold">
                      Live Demo
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white hover:opacity-80 transition-opacity cursor-pointer shrink-0"
                aria-label="Close case study"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 sm:px-10 py-9 space-y-10">
              <div className="space-y-4">
                <h2
                  id="case-study-title"
                  className="font-semibold text-[#1D1D1F] dark:text-white text-3xl sm:text-4xl leading-[1.06] tracking-[-0.035em] text-balance"
                >
                  {project.title}
                </h2>
                <p className="text-sm font-medium text-[#0071E3] dark:text-[#2997FF]">
                  {project.tagline}
                </p>
                <p className="text-[15px] text-[#6E6E73] dark:text-[#A1A1A6] leading-[1.65]">
                  {project.summary}
                </p>
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                  Role: {project.role}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D1D1F] dark:bg-white hover:opacity-90 text-white dark:text-black text-xs font-semibold transition-opacity whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Live Demo</span>
                    </a>
                  )}
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C1E] hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>View on GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Clean Hairline Highlights Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-black/[0.08] dark:border-white/[0.1]">
                {project.highlights.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="text-[11px] font-mono text-[#6E6E73] dark:text-[#98989D]">
                      {item.label}
                    </div>
                    <div className="text-sm font-semibold text-[#1D1D1F] dark:text-white tabular-nums">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Capabilities */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-white tracking-[-0.01em]">
                  Core Capabilities
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-[#1D1D1F]/85 dark:text-[#D2D2D7] leading-snug"
                    >
                      <Check className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Problem / Solution Split */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-black/[0.08] dark:border-white/[0.1]">
                <div className="space-y-2">
                  <h3 className="text-xs font-mono text-[#6E6E73] dark:text-[#98989D]">
                    The Problem
                  </h3>
                  <p className="text-sm text-[#1D1D1F]/85 dark:text-[#D2D2D7] leading-relaxed">
                    {project.problem}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xs font-mono text-[#0071E3] dark:text-[#2997FF]">
                    The Solution
                  </h3>
                  <p className="text-sm text-[#1D1D1F]/85 dark:text-[#D2D2D7] leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Architecture Flow */}
              <div className="rounded-2xl bg-[#0A0A0C] dark:bg-[#141416] p-6 text-white space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-xs font-mono text-[#2997FF]">
                    System Architecture Flow
                  </h3>
                  <span className="text-[11px] font-mono text-[#98989D] tabular-nums">
                    {project.architectureFlow.length} stages
                  </span>
                </div>

                <div className="flex flex-col md:flex-row md:items-stretch gap-2.5 md:gap-2">
                  {project.architectureFlow.map((node, idx) => (
                    <div
                      key={node.label}
                      className="flex flex-col md:flex-row items-center gap-2 md:flex-1 min-w-0"
                    >
                      <div
                        className={`w-full flex-1 rounded-xl p-3.5 text-left ${
                          node.highlight
                            ? 'bg-[#1D1D1F] border border-[#2997FF]/50'
                            : 'bg-[#141416] dark:bg-[#1C1C1E] border border-white/[0.08]'
                        }`}
                      >
                        <div className="text-[10px] font-mono text-[#98989D] tabular-nums mb-1">
                          0{idx + 1}
                        </div>
                        <div className="text-xs font-semibold text-white leading-snug">
                          {node.label}
                        </div>
                        <div className="text-[11px] text-[#98989D] leading-snug mt-0.5">
                          {node.sublabel}
                        </div>
                      </div>

                      {idx < project.architectureFlow.length - 1 && (
                        <>
                          <ArrowRight
                            className="hidden md:block w-3.5 h-3.5 text-[#2997FF] shrink-0"
                            aria-hidden="true"
                          />
                          <ArrowDown
                            className="md:hidden w-3.5 h-3.5 text-[#2997FF] shrink-0"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Engineering Decisions */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-white tracking-[-0.01em]">
                  Key Engineering Decisions
                </h3>
                <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                  {project.engineeringDecisions.map((decision, idx) => (
                    <li
                      key={decision}
                      className="py-3 first:pt-0 last:pb-0 flex items-start gap-3 text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed"
                    >
                      <span className="font-mono text-xs text-[#0071E3] dark:text-[#2997FF] font-semibold mt-0.5 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{decision}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack */}
              <div className="space-y-3 pt-6 border-t border-black/[0.08] dark:border-white/[0.1]">
                <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-white tracking-[-0.01em]">
                  Technology Stack
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.stackGroups.map((group) => (
                    <div key={group.group} className="space-y-1">
                      <div className="text-xs font-mono text-[#6E6E73] dark:text-[#98989D]">
                        {group.group}
                      </div>
                      <p className="text-sm text-[#1D1D1F] dark:text-[#F5F5F7] font-medium">
                        {group.items.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="shrink-0 flex items-center justify-between gap-4 px-6 sm:px-8 py-4 border-t border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0A0A0C]">
              {prevProject ? (
                <button
                  type="button"
                  onClick={() => onSelect(prevProject)}
                  className="inline-flex items-center gap-2 text-left text-xs cursor-pointer min-w-0"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0 text-[#0071E3] dark:text-[#2997FF]" />
                  <span className="truncate">
                    <span className="block text-[10px] font-mono text-[#6E6E73] dark:text-[#98989D]">
                      Previous
                    </span>
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">
                      {prevProject.title}
                    </span>
                  </span>
                </button>
              ) : (
                <span />
              )}

              {nextProject ? (
                <button
                  type="button"
                  onClick={() => onSelect(nextProject)}
                  className="inline-flex items-center gap-2 text-right text-xs cursor-pointer min-w-0"
                >
                  <span className="truncate">
                    <span className="block text-[10px] font-mono text-[#6E6E73] dark:text-[#98989D]">
                      Next
                    </span>
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">
                      {nextProject.title}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[#0071E3] dark:text-[#2997FF]" />
                </button>
              ) : (
                <span />
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
