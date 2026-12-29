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
            style={{ backgroundColor: 'var(--backdrop-scrim)' }}
            className="absolute inset-0 backdrop-blur-md"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="relative z-10 w-full max-w-3xl h-full bg-surface text-ink shadow-2xl flex flex-col border-l border-line overflow-hidden"
          >
            <div className="shrink-0 flex items-center justify-between gap-4 px-6 sm:px-8 h-16 border-b border-line glass-nav">
              <div className="flex items-center gap-2 text-xs font-medium text-ink-muted min-w-0 truncate">
                <span className="text-accent font-semibold">
                  {project.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{project.year}</span>
                {project.liveUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-live font-semibold">
                      Live Demo
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <kbd
                  aria-hidden="true"
                  className="hidden sm:inline-flex items-center justify-center h-6 px-1.5 rounded bg-elevated border border-line font-mono text-[10px] font-medium text-ink-muted shadow-[0_1px_0_var(--border-strong)]"
                >
                  ESC
                </kbd>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-elevated border border-line text-ink hover:border-line-strong cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-accent"
                  aria-label="Close case study"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 sm:px-10 py-9 space-y-10">
              <div className="space-y-4">
                <h2
                  id="case-study-title"
                  className="font-semibold text-ink text-3xl sm:text-4xl leading-[1.06] tracking-[-0.035em] text-balance"
                >
                  {project.title}
                </h2>
                <p className="text-sm font-medium text-accent">
                  {project.tagline}
                </p>
                <p className="text-[15px] text-ink-secondary leading-[1.65]">
                  {project.summary}
                </p>
                <p className="text-xs text-ink-muted">
                  Role: {project.role}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text hover:opacity-90 text-xs font-semibold whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Live Demo</span>
                    </a>
                  )}
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-elevated border border-line hover:border-line-strong text-ink text-xs font-semibold whitespace-nowrap"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>View on GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                {project.previewImage && (
                  <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-elevated border border-line mt-4">
                    <img
                      src={project.previewImage}
                      alt={`${project.title} interface preview`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-line">
                {project.highlights.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="text-[11px] font-mono text-ink-muted">
                      {item.label}
                    </div>
                    <div className="text-sm font-semibold text-ink tabular-nums">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-ink tracking-[-0.01em]">
                  Core Capabilities
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-ink-secondary leading-snug"
                    >
                      <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-line">
                <div className="space-y-2">
                  <h3 className="text-xs font-mono text-ink-muted">
                    The Problem
                  </h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {project.problem}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xs font-mono text-accent">
                    The Solution
                  </h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Semantic Architecture Flow Diagram */}
              <div className="rounded-2xl bg-elevated border border-line p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-xs font-mono text-accent">
                    System Architecture Flow
                  </h3>
                  <span className="text-[11px] font-mono text-ink-muted tabular-nums">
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
                        className={`w-full flex-1 rounded-xl p-3.5 border text-left transition-colors hover:bg-accent-soft ${
                          node.highlight
                            ? 'bg-surface border-line-strong'
                            : 'bg-surface/70 border-line'
                        }`}
                      >
                        <div
                          className={`text-[10px] font-mono tabular-nums mb-1 ${
                            node.highlight ? 'text-accent font-semibold' : 'text-ink-muted'
                          }`}
                        >
                          0{idx + 1}
                        </div>
                        <div className="text-xs font-semibold text-ink leading-snug">
                          {node.label}
                        </div>
                        <div className="text-[11px] text-ink-muted leading-snug mt-0.5">
                          {node.sublabel}
                        </div>
                      </div>

                      {idx < project.architectureFlow.length - 1 && (
                        <>
                          <ArrowRight
                            className="hidden md:block w-3.5 h-3.5 text-accent shrink-0"
                            aria-hidden="true"
                          />
                          <ArrowDown
                            className="md:hidden w-3.5 h-3.5 text-accent shrink-0"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-ink tracking-[-0.01em]">
                  Key Engineering Decisions
                </h3>
                <ul className="divide-y divide-line">
                  {project.engineeringDecisions.map((decision, idx) => (
                    <li
                      key={decision}
                      className="py-3 first:pt-0 last:pb-0 flex items-start gap-3 text-sm text-ink-secondary leading-relaxed"
                    >
                      <span className="font-mono text-xs text-accent font-semibold mt-0.5 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{decision}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-6 border-t border-line">
                <h3 className="text-sm font-semibold text-ink tracking-[-0.01em]">
                  Technology Stack
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.stackGroups.map((group) => (
                    <div key={group.group} className="space-y-1">
                      <div className="text-xs font-mono text-ink-muted">
                        {group.group}
                      </div>
                      <p className="text-sm text-ink font-medium">
                        {group.items.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="shrink-0 flex items-center justify-between gap-4 px-6 sm:px-8 py-4 border-t border-line bg-surface">
              {prevProject ? (
                <button
                  type="button"
                  onClick={() => onSelect(prevProject)}
                  className="inline-flex items-center gap-2 text-left text-xs cursor-pointer min-w-0 hover:text-accent"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0 text-accent" />
                  <span className="truncate">
                    <span className="block text-[10px] font-mono text-ink-muted">
                      Previous
                    </span>
                    <span className="font-semibold text-ink">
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
                  className="inline-flex items-center gap-2 text-right text-xs cursor-pointer min-w-0 hover:text-accent"
                >
                  <span className="truncate">
                    <span className="block text-[10px] font-mono text-ink-muted">
                      Next
                    </span>
                    <span className="font-semibold text-ink">
                      {nextProject.title}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-accent" />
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
