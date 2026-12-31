'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Layers } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMicroSfx } from '@/components/micro-sfx-provider';

const HeroConstellation3D = dynamic(() => import('@/components/hero-constellation-3d'), {
  ssr: false,
  loading: () => null,
});

export interface ConstellationSystem {
  id: 'crowdsense-ai' | 'payrecover-ai' | 'vote-route';
  name: string;
  tag: string;
  accent: string;
  accentDark: string;
  stages: string[];
  liveUrl?: string;
  nodeX: number;
  nodeY: number;
}

const SYSTEMS: ConstellationSystem[] = [
  {
    id: 'crowdsense-ai',
    name: 'CrowdSense AI',
    tag: 'Digital Twin',
    accent: '#0891B2',
    accentDark: '#22D3EE',
    stages: [
      'Crowd Telemetry',
      'Surge Forecasting',
      'Evacuation Pathfinding',
      '2D/3D Stadium Twin',
    ],
    liveUrl: 'https://crowdsense-ai-e3jr.onrender.com/',
    nodeX: 50,
    nodeY: 18,
  },
  {
    id: 'payrecover-ai',
    name: 'PayRecover AI',
    tag: 'Autonomous Agent',
    accent: '#7C3AED',
    accentDark: '#8B5CF6',
    stages: [
      'Webhook Ingest',
      'Nemotron AI Classify',
      'Deterministic Policy',
      'Autonomous Retry',
    ],
    nodeX: 21,
    nodeY: 75,
  },
  {
    id: 'vote-route',
    name: 'VoteRoute',
    tag: 'Failover AI',
    accent: '#2563EB',
    accentDark: '#38BDF8',
    stages: [
      'Voter Profile',
      'Gemini Multi-Turn',
      'Circuit Breaker',
      'Offline Rule Engine',
    ],
    liveUrl: 'https://vote-route.onrender.com/',
    nodeX: 79,
    nodeY: 75,
  },
];

function openCaseStudy(id: string) {
  window.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: id }));
}

export function HeroConstellation({
  scrollIndex,
}: {
  /** Optional scroll-driven index (0..2) synced from CommandCenter section scroll */
  scrollIndex?: number;
}) {
  const reducedMotion = useReducedMotion();
  const { playTick } = useMicroSfx();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [isInView, setIsInView] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const manualOverrideRef = useRef(false);

  const activeLoop = isInView && isPageVisible && !reducedMotion;

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const checkViewport = () => setIsDesktop(window.innerWidth >= 1024);
    checkViewport();

    const syncVisibility = () => setIsPageVisible(!document.hidden);
    syncVisibility();

    const io = new IntersectionObserver(
      (entries) => setIsInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.08 }
    );
    if (stageRef.current) io.observe(stageRef.current);

    window.addEventListener('resize', checkViewport, { passive: true });
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      obs.disconnect();
      io.disconnect();
      window.removeEventListener('resize', checkViewport);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  // Follow scroll-driven rotation automatically when user isn't hovering/clicking a node
  useEffect(() => {
    if (typeof scrollIndex !== 'number' || paused || manualOverrideRef.current) return;
    if (scrollIndex >= 0 && scrollIndex < SYSTEMS.length) {
      setActiveIdx(scrollIndex);
    }
  }, [scrollIndex, paused]);

  // Also gently auto-cycle every 4.5s when visible & idle
  useEffect(() => {
    if (reducedMotion || paused || !activeLoop) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SYSTEMS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [reducedMotion, paused, activeLoop]);

  const activeSys = SYSTEMS[activeIdx];
  const color = isDark ? activeSys.accentDark : activeSys.accent;

  const handleSelect = (idx: number, userInitiated = false) => {
    if (userInitiated) {
      setPaused(true);
      manualOverrideRef.current = true;
      if (idx !== activeIdx) playTick();
    }
    setActiveIdx(idx);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !isDesktop || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 5.5 });
  };

  const handlePointerLeave = () => {
    setPaused(false);
    manualOverrideRef.current = false;
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => setPaused(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full select-none flex flex-col justify-between gap-4 h-full"
      style={{ perspective: '950px' }}
    >
      <div
        className="relative flex flex-col gap-3.5 transition-transform duration-300 ease-out"
        style={{
          transform: isDesktop
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
            : undefined,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Layered 3D Wireframe (desktop only) + 2D Interactive SVG Constellation */}
        <div className="relative h-[190px] sm:h-[210px] w-full rounded-2xl overflow-hidden">
          {!reducedMotion && isDesktop && (
            <HeroConstellation3D accentHex={color} active={activeLoop} />
          )}

          {/* Curved SVG Bezier Connectors + Flowing Data Pulses */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-[2]"
            aria-hidden="true"
          >
            {[
              { d: 'M 50 20 Q 28 40 21 72', idx: 0, targetIdx: 1 },
              { d: 'M 50 20 Q 72 40 79 72', idx: 0, targetIdx: 2 },
              { d: 'M 23 75 Q 50 93 77 75', idx: 1, targetIdx: 2 },
            ].map((edge) => {
              const lit = activeIdx === edge.idx || activeIdx === edge.targetIdx;
              return (
                <g key={edge.d}>
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={lit ? color : 'var(--border-strong)'}
                    strokeWidth={lit ? 0.9 : 0.5}
                    strokeOpacity={lit ? 0.78 : 0.45}
                    vectorEffect="non-scaling-stroke"
                  />
                  {lit && !reducedMotion && activeLoop && (
                    <path
                      d={edge.d}
                      fill="none"
                      stroke={color}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      className="constellation-pulse"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* 3 Interactive Touch/Hover/Click System Nodes */}
          {SYSTEMS.map((sys, idx) => {
            const isSel = idx === activeIdx;
            const c = isDark ? sys.accentDark : sys.accent;
            return (
              <button
                key={sys.id}
                type="button"
                data-cursor="INSPECT"
                onMouseEnter={() => handleSelect(idx, true)}
                onFocus={() => handleSelect(idx, true)}
                onClick={() => handleSelect(idx, true)}
                style={{
                  left: `${sys.nodeX}%`,
                  top: `${sys.nodeY}%`,
                  borderColor: isSel ? c : undefined,
                  boxShadow: isSel ? `0 0 22px -6px ${c}` : undefined,
                }}
                className={`absolute z-[4] -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full border backdrop-blur-md flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
                  isSel
                    ? 'bg-surface/95 text-ink scale-105'
                    : 'bg-surface/65 border-line text-ink-secondary hover:text-ink'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: c }}
                />
                <span>{sys.name}</span>
              </button>
            );
          })}
        </div>

        {/* Frosted Architecture Inspector Card */}
        <div
          className="relative z-[5] rounded-2xl border bg-elevated/55 backdrop-blur-md p-4 space-y-3 transition-colors duration-300"
          style={{
            borderColor: `color-mix(in srgb, ${color} 40%, var(--border-subtle))`,
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSys.id}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
                  <Layers className="w-3.5 h-3.5" style={{ color }} />
                  {activeSys.name}
                </span>
                <span
                  className="font-mono text-[10px] tracking-[0.08em] uppercase"
                  style={{ color }}
                >
                  {activeSys.tag}
                </span>
              </div>

              <ol className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                {activeSys.stages.map((stage, i) => (
                  <li
                    key={stage}
                    className="flex items-center gap-1.5 text-[11px] leading-snug text-ink-secondary"
                  >
                    <span
                      className="font-mono text-[9.5px] font-semibold tabular-nums shrink-0"
                      style={{ color }}
                    >
                      0{i + 1}
                    </span>
                    <span className="truncate text-ink/90">{stage}</span>
                  </li>
                ))}
              </ol>

              <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11.5px] font-medium">
                <button
                  type="button"
                  data-cursor="INSPECT"
                  onClick={() => {
                    playTick();
                    openCaseStudy(activeSys.id);
                  }}
                  className="inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ color }}
                >
                  <span>Case Study</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                {activeSys.liveUrl && (
                  <a
                    href={activeSys.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="EXPLORE ↗"
                    className="inline-flex items-center gap-1 text-ink-secondary hover:text-ink transition-colors"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 3 quiet progress dots showing scroll/auto cycle position */}
        <div className="flex items-center justify-center gap-2 pt-0.5">
          {SYSTEMS.map((sys, idx) => {
            const isSel = idx === activeIdx;
            const c = isDark ? sys.accentDark : sys.accent;
            return (
              <button
                key={sys.id}
                type="button"
                aria-label={`Inspect ${sys.name}`}
                onClick={() => handleSelect(idx, true)}
                className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                style={{
                  width: isSel ? 22 : 6,
                  backgroundColor: isSel ? c : 'var(--border-strong)',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
