'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Layers,
  LayoutGrid,
} from 'lucide-react';
import { GithubIcon } from '@/components/ui/icons';
import { SpotlightCard } from '@/components/spotlight-card';
import { LiveBadge } from '@/components/live-badge';
import { useSmoothScroll } from '@/components/smooth-scroll-provider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMicroSfx } from '@/components/micro-sfx-provider';
import type { ProjectCaseStudy } from '@/lib/data';

interface ProjectDeckProps {
  projects: ProjectCaseStudy[];
  filterKey: string;
  onSelectProject: (project: ProjectCaseStudy) => void;
  drawerOpen: boolean;
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

// Crisp single-step bi-directional 3D page-flip variants powered by spring physics
const pageFlipVariants: Variants = {
  enter: (dir: number) =>
    dir >= 0
      ? {
          x: 24,
          y: 12,
          z: -36,
          rotateY: -5,
          rotateZ: 0,
          scale: 0.96,
          opacity: 0.92,
          zIndex: 25,
        }
      : {
          x: '-106%',
          y: 0,
          z: 0,
          rotateY: 12,
          rotateZ: -3.5,
          scale: 0.96,
          opacity: 1,
          zIndex: 40,
        },
  center: {
    x: 0,
    y: 0,
    z: 0,
    rotateY: 0,
    rotateZ: 0,
    scale: 1,
    opacity: 1,
    zIndex: 30,
    transition: {
      type: 'spring',
      stiffness: 340,
      damping: 33,
      mass: 0.85,
    },
  },
  exit: (dir: number) =>
    dir >= 0
      ? {
          x: '-115%',
          y: 0,
          z: 20,
          rotateY: 14,
          rotateZ: -4,
          scale: 0.95,
          opacity: 0,
          zIndex: 40,
          transition: {
            x: { type: 'spring', stiffness: 310, damping: 32, mass: 0.85 },
            rotateY: { type: 'spring', stiffness: 280, damping: 28 },
            rotateZ: { type: 'spring', stiffness: 290, damping: 30 },
            scale: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
            opacity: { duration: 0.2, delay: 0.14 },
          },
        }
      : {
          x: 24,
          y: 12,
          z: -42,
          rotateY: -5,
          rotateZ: 0,
          scale: 0.95,
          opacity: 0,
          zIndex: 20,
          transition: {
            type: 'spring',
            stiffness: 330,
            damping: 34,
            mass: 0.85,
          },
        },
};

function ProjectVisualSlot({ project }: { project: ProjectCaseStudy }) {
  if (project.previewImage) {
    return (
      <div className="h-full flex flex-col justify-center gap-2.5">
        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-elevated border border-line">
          <img
            src={project.previewImage}
            alt={`${project.title} interface preview`}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] select-none"
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted px-0.5">
          <span className="truncate">{project.role}</span>
          <span className="tabular-nums shrink-0">{project.year}</span>
        </div>
      </div>
    );
  }

  const miniFlow = project.architectureFlow.slice(0, 3);
  return (
    <div className="h-full flex flex-col justify-between rounded-2xl bg-elevated border border-line p-4 sm:p-5 gap-3">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-ink-muted">
        <span className="text-accent font-medium">Architecture Flow</span>
        <span className="tabular-nums">{project.year}</span>
      </div>

      <div className="flex flex-col gap-1 my-auto">
        {miniFlow.map((node, idx) => (
          <div key={node.label} className="flex flex-col items-stretch">
            <div
              className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-3 ${
                node.highlight
                  ? 'bg-surface border-line-strong'
                  : 'bg-surface/80 border-line'
              }`}
            >
              <div className="flex items-baseline gap-2 min-w-0">
                <span
                  className={`font-mono text-[10px] tabular-nums shrink-0 ${
                    node.highlight ? 'text-accent font-semibold' : 'text-ink-muted'
                  }`}
                >
                  0{idx + 1}
                </span>
                <span className="text-xs font-semibold text-ink truncate">
                  {node.label}
                </span>
              </div>
              <span className="text-[10px] font-mono text-ink-muted truncate max-w-[44%]">
                {node.sublabel}
              </span>
            </div>
            {idx < miniFlow.length - 1 && (
              <div className="flex justify-center py-0.5" aria-hidden="true">
                <ArrowDown className="w-3 h-3 text-accent/70" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        {project.techPreview.slice(0, 3).map((tech, idx) => (
          <span key={tech} className="inline-flex items-center gap-2">
            {idx > 0 && <span aria-hidden="true">·</span>}
            <span>{tech}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function ProjectDeck({
  projects,
  filterKey,
  onSelectProject,
  drawerOpen,
}: ProjectDeckProps) {
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck');
  const [[activeIndex, direction], setPageState] = useState<[number, number]>([0, 1]);
  const [isMobile, setIsMobile] = useState(false);

  const reducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const { playTick } = useMicroSfx();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const lastFlipAtRef = useRef(0);
  const pendingIdxRef = useRef<number | null>(null);
  const pendingTimerRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const safeIndexRef = useRef(0);

  const count = projects.length;
  const safeIndex = count > 0 ? clamp(activeIndex, 0, count - 1) : 0;
  safeIndexRef.current = safeIndex;
  const activeProject = projects[safeIndex];
  const useScrollTrack = viewMode === 'deck' && count > 1 && !reducedMotion;

  const commitActiveIndex = useCallback(
    (nextIdx: number) => {
      const prev = safeIndexRef.current;
      if (prev === nextIdx) return;
      safeIndexRef.current = nextIdx;
      lastFlipAtRef.current = performance.now();
      playTick();
      setPageState([nextIdx, nextIdx > prev ? 1 : -1]);
    },
    [playTick]
  );

  // Responsive offset detection (keeps peeking card rims tight on phones)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  // Reset active deck index cleanly on category filter switch
  useEffect(() => {
    setPageState([0, 1]);
    pendingIdxRef.current = null;
    if (pendingTimerRef.current) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }, [filterKey]);

  // Passive, non-blocking scroll listener synced with Lenis — NEVER hijacks wheel events
  useEffect(() => {
    if (!useScrollTrack) return;

    let rafId = 0;
    const MIN_FLIP_INTERVAL_MS = 95;

    const getNavOffset = () => (window.innerWidth >= 1024 ? 72 : 64);

    const syncFromScroll = () => {
      rafId = 0;
      if (isProgrammaticScrollRef.current) return;

      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const navOffset = getNavOffset();
      const stickyHeight = window.innerHeight - navOffset;
      const scrollable = Math.max(1, track.offsetHeight - stickyHeight);
      const progress = clamp((navOffset - rect.top) / scrollable, 0, 1);

      const nextIdx = clamp(Math.round(progress * (count - 1)), 0, count - 1);
      const now = performance.now();
      const elapsed = now - lastFlipAtRef.current;

      if (elapsed >= MIN_FLIP_INTERVAL_MS) {
        if (pendingTimerRef.current) {
          window.clearTimeout(pendingTimerRef.current);
          pendingTimerRef.current = null;
        }
        commitActiveIndex(nextIdx);
      } else {
        // Clean trailing debounce so rapid wheel bursts still settle on exact target card
        pendingIdxRef.current = nextIdx;
        if (!pendingTimerRef.current) {
          pendingTimerRef.current = window.setTimeout(() => {
            pendingTimerRef.current = null;
            if (pendingIdxRef.current !== null) {
              commitActiveIndex(pendingIdxRef.current);
              pendingIdxRef.current = null;
            }
          }, MIN_FLIP_INTERVAL_MS - elapsed);
        }
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (pendingTimerRef.current) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [useScrollTrack, count, commitActiveIndex]);

  // Keep Lenis smooth scroll, Prev/Next buttons, peeking rims, and jump pills in sync
  const scrollToCard = useCallback(
    (targetIdx: number, explicitDir?: number) => {
      const clampedIdx = clamp(targetIdx, 0, count - 1);
      const prev = safeIndexRef.current;
      if (prev !== clampedIdx) {
        safeIndexRef.current = clampedIdx;
        playTick();
      }
      setPageState([clampedIdx, explicitDir ?? (clampedIdx >= prev ? 1 : -1)]);
      lastFlipAtRef.current = performance.now();

      if (!useScrollTrack || !trackRef.current) return;

      const track = trackRef.current;
      const navOffset = window.innerWidth >= 1024 ? 72 : 64;
      const stickyHeight = window.innerHeight - navOffset;
      const scrollable = Math.max(1, track.offsetHeight - stickyHeight);
      const trackTopDoc = track.getBoundingClientRect().top + window.scrollY;
      const fraction = count > 1 ? clampedIdx / (count - 1) : 0;
      const targetScrollY = Math.max(0, trackTopDoc - navOffset + fraction * scrollable);

      isProgrammaticScrollRef.current = true;
      scrollTo(targetScrollY, { offset: 0, duration: 0.72 });
      window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 780);
    },
    [count, useScrollTrack, scrollTo, playTick]
  );

  const goNext = useCallback(() => {
    if (count <= 1) return;
    scrollToCard((safeIndex + 1) % count, 1);
  }, [count, safeIndex, scrollToCard]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    scrollToCard((safeIndex - 1 + count) % count, -1);
  }, [count, safeIndex, scrollToCard]);

  // Scroll only the horizontal pill strip (never hijack vertical window scroll)
  useEffect(() => {
    if (viewMode !== 'deck' || !stripRef.current) return;
    const strip = stripRef.current;
    const activeBtn = strip.querySelector<HTMLButtonElement>(
      `[data-series-idx="${safeIndex}"]`
    );
    if (!activeBtn) return;

    const btnLeft = activeBtn.offsetLeft;
    const btnRight = btnLeft + activeBtn.offsetWidth;
    const viewLeft = strip.scrollLeft;
    const viewRight = viewLeft + strip.clientWidth;

    if (btnLeft < viewLeft + 12 || btnRight > viewRight - 12) {
      const targetLeft = btnLeft - (strip.clientWidth - activeBtn.offsetWidth) / 2;
      strip.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [safeIndex, viewMode, reducedMotion]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (drawerOpen || viewMode !== 'deck' || count <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  if (count === 0 || !activeProject) return null;

  const trackHeightVh = Math.min(480, Math.max(165, (count - 1) * 38 + 100));
  const stepX = isMobile ? 10 : 18;
  const stepY = isMobile ? 8 : 11;
  const remainingAfter = Math.max(0, count - 1 - safeIndex);

  return (
    <div className="space-y-6">
      {/* ════════════════════════════════════════════════════════════════
          DECK MODE: 3D Perspective Single-Step Spring Page-Flip Deck
         ════════════════════════════════════════════════════════════════ */}
      {viewMode === 'deck' && (
        <div
          ref={trackRef}
          style={useScrollTrack ? { height: `${trackHeightVh}svh` } : undefined}
          className="relative w-full"
        >
          <div
            onKeyDown={handleKeyDown}
            tabIndex={0}
            aria-label={`Project series deck, showing card ${safeIndex + 1} of ${count}.`}
            className={`${
              useScrollTrack
                ? 'sticky top-14 lg:top-16 min-h-[calc(100svh-3.5rem)] lg:min-h-[calc(100svh-4rem)] flex flex-col justify-center'
                : 'relative py-2'
            } w-full overflow-x-clip focus-visible:outline-2 focus-visible:outline-accent rounded-3xl`}
          >
            <div className="w-full space-y-5 sm:space-y-6 py-4">
              {/* Deck Header & Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-elevated border border-line text-[11px] font-mono text-ink-secondary tabular-nums">
                    <span className="text-accent font-semibold">PROJECT SERIES</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {pad(safeIndex + 1)} / {pad(count)}
                    </span>
                  </div>

                  {count > 1 && !reducedMotion && (
                    <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-muted">
                      <ArrowDown className="w-3 h-3 text-accent" />
                      <span>Scroll or use arrows to flip</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {count > 1 && (
                    <div className="flex items-center gap-1.5">
                      <span className="hidden md:inline-flex items-center gap-1 mr-1" aria-hidden="true">
                        <kbd className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-elevated border border-line font-mono text-[10px] text-ink-muted shadow-[0_1px_0_var(--border-strong)]">
                          ←
                        </kbd>
                        <kbd className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-elevated border border-line font-mono text-[10px] text-ink-muted shadow-[0_1px_0_var(--border-strong)]">
                          →
                        </kbd>
                      </span>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous project card"
                        className="btn-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface border border-line hover:border-accent/60 hover:bg-accent-soft hover:text-accent hover:shadow-[0_0_0_1px_var(--accent-soft)] text-ink cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next project card"
                        className="btn-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface border border-line hover:border-accent/60 hover:bg-accent-soft hover:text-accent hover:shadow-[0_0_0_1px_var(--accent-soft)] text-ink cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Segmented Toggle: Deck | All Grid with sliding active pill */}
                  <div
                    role="group"
                    aria-label="Project layout view"
                    className="relative inline-flex items-center p-1 rounded-full bg-elevated border border-line"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('deck')}
                      aria-pressed={true}
                      className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink whitespace-nowrap cursor-pointer"
                    >
                      <motion.span
                        layoutId="deck-view-mode-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 rounded-full bg-surface border border-line shadow-xs z-0"
                      />
                      <Layers className="relative z-10 w-3.5 h-3.5 text-accent" />
                      <span className="relative z-10">Deck</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-pressed={false}
                      className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap cursor-pointer"
                    >
                      <LayoutGrid className="relative z-10 w-3.5 h-3.5" />
                      <span className="relative z-10">All Grid</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 3D Perspective Deck Stage (perspective: 1200px, recessed Z-axis backing rims) */}
              <div
                style={{ perspective: reducedMotion ? undefined : '1200px' }}
                className="relative w-full pb-8 sm:pb-9 pr-5 sm:pr-10 lg:pr-12"
              >
                <div
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative w-full grid isolate"
                >
                  {/* Static recessed 3D backing rim 2 (deepest along Z-axis) */}
                  {remainingAfter >= 2 && (
                    <div
                      aria-hidden="true"
                      onClick={() => scrollToCard(safeIndex + 2, 1)}
                      style={{
                        gridArea: '1 / 1',
                        transform: `translate3d(${stepX * 2}px, ${stepY * 2}px, -72px) scale(0.925)`,
                        transformOrigin: 'center left',
                        zIndex: 10,
                      }}
                      className="rounded-3xl bg-elevated border border-line shadow-sm cursor-pointer transition-transform duration-300"
                    />
                  )}

                  {/* Static recessed 3D backing rim 1 (next card silhouette — zero text bleed) */}
                  {remainingAfter >= 1 && (
                    <div
                      aria-hidden="true"
                      onClick={() => scrollToCard(safeIndex + 1, 1)}
                      style={{
                        gridArea: '1 / 1',
                        transform: `translate3d(${stepX}px, ${stepY}px, -36px) scale(0.962)`,
                        transformOrigin: 'center left',
                        zIndex: 20,
                      }}
                      className="rounded-3xl bg-surface border border-line shadow-md cursor-pointer hover:border-line-strong transition-all duration-300"
                    />
                  )}

                  {/* Active Card with Bi-Directional 3D Spring Page Flip */}
                  <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                      key={activeProject.id}
                      custom={direction}
                      variants={reducedMotion ? undefined : pageFlipVariants}
                      initial={reducedMotion ? { opacity: 1 } : 'enter'}
                      animate={reducedMotion ? { opacity: 1 } : 'center'}
                      exit={reducedMotion ? { opacity: 0 } : 'exit'}
                      style={{
                        gridArea: '1 / 1',
                        transformOrigin: 'center left',
                        transformStyle: 'preserve-3d',
                      }}
                      className="w-full max-w-full will-change-transform"
                    >
                      <SpotlightCard
                        as="article"
                        className="group rounded-3xl bg-surface border border-line-strong shadow-xl h-full min-h-[380px] sm:min-h-[400px]"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 p-5 sm:p-8 h-full items-stretch">
                          {/* Visual Side: 5 cols */}
                          <div className="lg:col-span-5 flex flex-col">
                            <ProjectVisualSlot project={activeProject} />
                          </div>

                          {/* Details Side: 7 cols */}
                          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                                <span className="font-mono text-accent font-semibold tabular-nums">
                                  {pad(safeIndex + 1)}
                                </span>
                                <span aria-hidden="true">·</span>
                                {activeProject.liveUrl && (
                                  <>
                                    <LiveBadge tone="live" label="Live Demo" className="font-semibold" />
                                    <span aria-hidden="true">·</span>
                                  </>
                                )}
                                <span className="text-accent">{activeProject.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{activeProject.year}</span>
                              </div>

                              <div className="space-y-1">
                                <h3 className="font-semibold text-xl sm:text-[1.75rem] text-ink leading-[1.1] tracking-[-0.03em]">
                                  {activeProject.title}
                                </h3>
                                <p className="text-xs sm:text-sm font-medium text-ink-secondary">
                                  {activeProject.tagline}
                                </p>
                              </div>

                              <p className="text-xs sm:text-sm text-ink-secondary leading-[1.6] line-clamp-3">
                                {activeProject.summary}
                              </p>

                              <ul className="space-y-1.5 text-xs sm:text-[13px] text-ink-secondary hidden sm:block">
                                {activeProject.features.slice(0, 2).map((feat) => (
                                  <li key={feat} className="flex items-baseline gap-2.5">
                                    <span
                                      className="font-mono text-xs text-accent shrink-0"
                                      aria-hidden="true"
                                    >
                                      —
                                    </span>
                                    <span className="line-clamp-1">{feat}</span>
                                  </li>
                                ))}
                              </ul>

                              <p className="text-[11px] font-mono text-ink-muted pt-0.5">
                                {activeProject.techPreview.join(' · ')}
                              </p>
                            </div>

                            <div className="pt-3.5 border-t border-line flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2.5">
                                {activeProject.liveUrl && (
                                  <a
                                    href={activeProject.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-btn-bg text-btn-text hover:opacity-90 text-xs font-semibold whitespace-nowrap"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>Live Demo</span>
                                  </a>
                                )}

                                <button
                                  type="button"
                                  onClick={() => onSelectProject(activeProject)}
                                  className="btn-press inline-flex items-center gap-1 px-4 py-2 rounded-full bg-elevated border border-line hover:border-line-strong text-ink hover:text-accent text-xs font-semibold cursor-pointer whitespace-nowrap"
                                >
                                  <span>Read Case Study</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <a
                                href={activeProject.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${activeProject.title} GitHub repository`}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap"
                              >
                                <GithubIcon className="w-4 h-4" />
                                <span className="hidden sm:inline">Source</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      </SpotlightCard>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Deck Scroll Progress Hairline + Numbered Jump Strip */}
              {count > 1 && (
                <div className="space-y-3">
                  <div className="h-[2px] w-full rounded-full bg-line overflow-hidden">
                    <motion.div
                      animate={{ scaleX: clamp((safeIndex + 1) / count, 0, 1) }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 320, damping: 32 }
                      }
                      className="h-full w-full origin-left bg-accent will-change-transform"
                    />
                  </div>

                  <div
                    ref={stripRef}
                    role="tablist"
                    aria-label="Jump to project in series"
                    className="relative flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
                  >
                    {projects.map((project, idx) => {
                      const active = idx === safeIndex;
                      return (
                        <button
                          key={project.id}
                          data-series-idx={idx}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => scrollToCard(idx)}
                          className={`btn-press inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent ${
                            active
                              ? 'bg-accent-soft text-accent border-accent font-semibold'
                              : 'bg-surface text-ink-secondary border-line hover:border-line-strong hover:text-ink'
                          }`}
                        >
                          <span className="font-mono text-[10px] tabular-nums opacity-80">
                            {pad(idx + 1)}
                          </span>
                          <span>{project.title.replace(' — AI ADHD Detection', '')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          ALL GRID MODE: Quick Scan 2-Column Bento Grid
         ════════════════════════════════════════════════════════════════ */}
      {viewMode === 'grid' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-elevated border border-line text-[11px] font-mono text-ink-secondary tabular-nums">
              <span className="text-accent font-semibold">ALL PROJECTS</span>
              <span aria-hidden="true">·</span>
              <span>{pad(count)} TOTAL</span>
            </div>

            <div
              role="group"
              aria-label="Project layout view"
              className="relative inline-flex items-center p-1 rounded-full bg-elevated border border-line"
            >
              <button
                type="button"
                onClick={() => setViewMode('deck')}
                aria-pressed={false}
                className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap cursor-pointer"
              >
                <Layers className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">Deck</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={true}
                className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink whitespace-nowrap cursor-pointer"
              >
                <motion.span
                  layoutId="deck-view-mode-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-full bg-surface border border-line shadow-xs z-0"
                />
                <LayoutGrid className="relative z-10 w-3.5 h-3.5 text-accent" />
                <span className="relative z-10">All Grid</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((project, idx) => (
              <SpotlightCard
                key={project.id}
                onClick={() => onSelectProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project);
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
                      <span className="font-mono text-accent font-semibold tabular-nums">
                        {pad(idx + 1)}
                      </span>
                      <span aria-hidden="true">·</span>
                      {project.liveUrl && (
                        <>
                          <LiveBadge tone="live" label="Live Demo" className="font-semibold" />
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span className="text-accent">{project.category}</span>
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
        </div>
      )}
    </div>
  );
}
