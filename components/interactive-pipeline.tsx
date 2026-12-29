'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ProjectCaseStudy } from '@/lib/data';

interface InteractivePipelineProps {
  project: ProjectCaseStudy;
}

export function InteractivePipeline({ project }: InteractivePipelineProps) {
  const reducedMotion = useReducedMotion();
  const nodes = project.architectureFlow;
  const defaultIdx = Math.max(
    0,
    nodes.findIndex((n) => n.highlight)
  );
  const [selectedIdx, setSelectedIdx] = useState<number>(defaultIdx);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeIdx = hoveredIdx ?? selectedIdx;
  const activeNode = nodes[activeIdx] ?? nodes[0];

  const stopCardOpen = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="space-y-3" onClick={stopCardOpen}>
      <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
        <span className="inline-flex items-center gap-2">
          <span>System Pipeline · {nodes.length} Stages</span>
          <span className="hidden sm:inline text-ink-muted/70">· hover/click node</span>
        </span>
        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-accent" />
      </div>

      {/* Connected 5-stage horizontal track with travelling cyan light pulse */}
      <div className="relative">
        {/* Delicate hairline connecting track spanning behind stage boxes (desktop row) */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute top-1/2 -translate-y-1/2 inset-x-4 h-px bg-line overflow-hidden z-0"
        >
          {!reducedMotion && (
            <motion.div
              className="absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-accent to-transparent opacity-90"
              initial={{ x: '-100%' }}
              animate={{ x: '700%' }}
              transition={{
                duration: 4.4,
                ease: 'linear',
                repeat: Infinity,
                repeatDelay: 0.9,
              }}
            />
          )}
        </div>

        <ol className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {nodes.map((node, stepIdx) => {
            const isActive = stepIdx === activeIdx;
            return (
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
                className="min-w-0"
              >
                <button
                  type="button"
                  onMouseEnter={() => setHoveredIdx(stepIdx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(stepIdx)}
                  onBlur={() => setHoveredIdx(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIdx(stepIdx);
                  }}
                  aria-pressed={selectedIdx === stepIdx}
                  className={`w-full h-full p-2.5 rounded-xl border text-left cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
                    isActive
                      ? 'bg-accent-soft border-accent/70 shadow-[0_0_0_1px_var(--accent-soft)]'
                      : node.highlight
                        ? 'bg-surface border-line-strong hover:border-accent/55'
                        : 'bg-surface/95 border-line hover:border-accent/55'
                  }`}
                >
                  <div
                    className={`font-mono text-[10px] tabular-nums mb-0.5 transition-colors ${
                      isActive
                        ? 'text-accent font-semibold'
                        : node.highlight
                          ? 'text-accent/85 font-semibold'
                          : 'text-ink-muted'
                    }`}
                  >
                    0{stepIdx + 1}
                  </div>
                  <div className="text-[11px] font-semibold text-ink leading-tight truncate">
                    {node.label}
                  </div>
                </button>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {/* Compact 1-line engineering note for hovered / focused / selected stage */}
      <div className="min-h-[26px] rounded-lg px-3 py-1.5 bg-surface/80 border border-line flex items-center gap-2 overflow-hidden">
        <span className="font-mono text-[10px] text-accent font-semibold tabular-nums shrink-0">
          0{activeIdx + 1}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={`${project.id}-${activeNode.label}`}
            initial={reducedMotion ? undefined : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -3 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="text-[11.5px] text-ink-secondary truncate"
          >
            <span className="font-semibold text-ink">{activeNode.label}:</span>{' '}
            <span>{activeNode.sublabel}</span>
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
