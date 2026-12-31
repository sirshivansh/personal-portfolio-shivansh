'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, Minimize2 } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMicroSfx } from '@/components/micro-sfx-provider';
import type { ProjectCaseStudy } from '@/lib/data';

interface ExplodedPreviewProps {
  project: ProjectCaseStudy;
  eager?: boolean;
  compact?: boolean;
}

export function ExplodedPreview({
  project,
  eager = false,
  compact = false,
}: ExplodedPreviewProps) {
  const [exploded, setExploded] = useState(false);
  const reducedMotion = useReducedMotion();
  const { playTick } = useMicroSfx();

  const toggleExplode = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    e.preventDefault();
    playTick();
    setExploded((prev) => !prev);
  };

  const flow = project.architectureFlow;
  const layerData = [
    {
      num: '01',
      label: 'DATA & INFRA',
      detail: flow[flow.length - 1]?.label ?? project.techPreview[project.techPreview.length - 1] ?? 'Cloud',
      z: 0,
      color: 'border-line bg-elevated/95',
    },
    {
      num: '02',
      label: 'CORE ENGINE',
      detail: flow.find((n) => n.highlight)?.label ?? flow[1]?.label ?? project.techPreview[1] ?? 'Service',
      z: compact ? 22 : 30,
      color: 'border-accent/60 bg-accent-soft/85',
    },
    {
      num: '03',
      label: 'API / LOGIC',
      detail: flow[0]?.label ?? project.techPreview[0] ?? 'REST API',
      z: compact ? 44 : 60,
      color: 'border-line-strong bg-surface/94',
    },
  ];

  const topZ = compact ? 66 : 90;

  return (
    <div
      data-cursor="3D"
      className="relative w-full aspect-[16/9] rounded-2xl overflow-visible select-none"
      style={{ perspective: reducedMotion ? undefined : '1100px' }}
    >
      {/* Floating minimal toggle pill in top-right */}
      <button
        type="button"
        onClick={toggleExplode}
        aria-pressed={exploded}
        aria-label={exploded ? `Collapse exploded view for ${project.title}` : `Inspect exploded layers for ${project.title}`}
        className={`absolute top-2.5 right-2.5 z-40 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono font-semibold backdrop-blur-md cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
          exploded
            ? 'bg-accent text-white dark:text-[#05070E] border-accent shadow-md'
            : 'bg-surface/85 text-ink border-line-strong hover:border-accent hover:text-accent shadow-sm'
        }`}
      >
        {exploded ? (
          <>
            <Minimize2 className="w-3 h-3" aria-hidden="true" />
            <span>Flatten</span>
          </>
        ) : (
          <>
            <Layers className="w-3 h-3" aria-hidden="true" />
            <span>Explode</span>
          </>
        )}
      </button>

      {/* 3D isometric exploded strata stack */}
      <motion.div
        animate={
          reducedMotion
            ? { rotateX: 0, rotateZ: 0, scale: 1 }
            : exploded
              ? { rotateX: 50, rotateZ: -20, scale: compact ? 0.62 : 0.64, y: compact ? 18 : 22 }
              : { rotateX: 0, rotateZ: 0, scale: 1, y: 0 }
        }
        transition={{ type: 'spring', stiffness: 220, damping: 24, mass: 0.9 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative w-full h-full"
      >
        {/* Underlying architectural strata (revealed when exploded) */}
        {layerData.map((layer) => (
          <motion.div
            key={layer.num}
            aria-hidden={!exploded}
            animate={
              exploded
                ? {
                    opacity: 1,
                    z: layer.z,
                  }
                : {
                    opacity: 0,
                    z: 0,
                  }
            }
            transition={{ type: 'spring', stiffness: 210, damping: 24 }}
            className={`pointer-events-none absolute inset-0 rounded-2xl border backdrop-blur-sm px-4 py-3 flex items-end justify-between shadow-lg ${layer.color}`}
          >
            <div className="flex items-center gap-2 font-mono text-[10px]">
              <span className="text-accent font-semibold">{layer.num}</span>
              <span className="font-semibold text-ink tracking-[0.04em]">{layer.label}</span>
            </div>
            <span className="font-mono text-[10px] text-ink-secondary truncate max-w-[52%]">
              {layer.detail}
            </span>
          </motion.div>
        ))}

        {/* Top Layer (04): Live UI Preview Screenshot or Architectural Surface */}
        <motion.div
          animate={
            exploded
              ? {
                  z: topZ,
                  boxShadow: '0 26px 50px -18px rgba(0,0,0,0.45)',
                }
              : {
                  z: 0,
                  boxShadow: '0 4px 16px -8px rgba(0,0,0,0.18)',
                }
          }
          transition={{ type: 'spring', stiffness: 210, damping: 24 }}
          className={`relative w-full h-full rounded-2xl overflow-hidden border bg-surface ${
            exploded ? 'border-accent/70' : 'border-line'
          }`}
        >
          {project.previewImage ? (
            <img
              src={project.previewImage}
              alt={`${project.title} interface preview`}
              referrerPolicy="no-referrer"
              loading={eager ? 'eager' : 'lazy'}
              draggable={false}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] select-none"
            />
          ) : (
            <div className="w-full h-full bg-elevated p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted">
                <span className="text-accent font-semibold">ARCHITECTURE</span>
                <span className="tabular-nums">{project.year}</span>
              </div>
              <div className="space-y-1.5 my-auto">
                {project.architectureFlow.slice(0, 3).map((node, idx) => (
                  <div
                    key={node.label}
                    className={`rounded-lg px-2.5 py-1.5 border flex items-center justify-between gap-2 text-[11px] ${
                      node.highlight
                        ? 'bg-surface border-accent/45'
                        : 'bg-surface/80 border-line'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-accent font-semibold">
                        0{idx + 1}
                      </span>
                      <span className="font-semibold text-ink truncate">{node.label}</span>
                    </span>
                    <span className="font-mono text-[9.5px] text-ink-muted truncate max-w-[42%]">
                      {node.sublabel}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-[10px] font-mono text-ink-muted truncate">
                {project.techPreview.slice(0, 3).join(' · ')}
              </div>
            </div>
          )}

          {exploded && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 px-3 py-1.5 bg-canvas/75 backdrop-blur-sm border-t border-accent/40 flex items-center justify-between font-mono text-[9.5px]">
              <span className="text-accent font-semibold">04 · UI / EXPERIENCE</span>
              <span className="text-ink-muted">{project.category}</span>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
