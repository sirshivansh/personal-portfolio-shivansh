'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
import { useReducedMotion } from '@/hooks/useReducedMotion';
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
                  : 'bg-surface/75 border-line'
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const reducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const currentFloatRef = useRef(0);
  const targetFloatRef = useRef(0);
  const activeIndexRef = useRef(0);

  const count = projects.length;
  const safeIndex = count > 0 ? clamp(activeIndex, 0, count - 1) : 0;
  activeIndexRef.current = safeIndex;
  const useScrollTrack = viewMode === 'deck' && count > 1 && !reducedMotion;

  // Responsive offset detection (keeps peeking cards tight on phones)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  // Reset active deck index cleanly on category filter switch
  useEffect(() => {
    setActiveIndex(0);
    currentFloatRef.current = 0;
    targetFloatRef.current = 0;
  }, [filterKey]);

  // Apply GPU-composited horizontal deck transforms directly to card DOM nodes (60fps, zero React re-render spam)
  const applyDeckTransforms = useCallback(
    (floatIdx: number) => {
      const stepX = isMobile ? 10 : 20;
      const stepY = isMobile ? 9 : 11;

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const diff = idx - floatIdx;

        // Past cards already slid out sideways
        if (diff <= -1.05) {
          el.style.transform = 'translate3d(-118%, 0px, 0) scale(0.94) rotate(-5deg)';
          el.style.opacity = '0';
          el.style.zIndex = '5';
          el.style.pointerEvents = 'none';
          return;
        }

        // Active card smoothly sliding sideways to the LEFT as you scroll DOWN
        if (diff < 0) {
          const slidePct = diff * 112; // 0% -> -112%
          const tilt = diff * 5.2; // 0deg -> -5.2deg
          const sc = 1 + diff * 0.04;
          const op = clamp(1 + diff * 0.85, 0, 1);
          el.style.transform = `translate3d(${slidePct.toFixed(2)}%, 0px, 0) scale(${sc.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;
          el.style.opacity = op.toFixed(3);
          el.style.zIndex = '40';
          el.style.pointerEvents = diff > -0.35 ? 'auto' : 'none';
          return;
        }

        // Hidden deep cards far in the stack
        if (diff > 3.2) {
          el.style.transform = `translate3d(${(stepX * 3).toFixed(1)}px, ${(stepY * 3).toFixed(1)}px, 0) scale(0.88)`;
          el.style.opacity = '0';
          el.style.zIndex = '1';
          el.style.pointerEvents = 'none';
          return;
        }

        // Front active (diff=0) and next 3 peeking stacked cards moving forward continuously
        const clamped = clamp(diff, 0, 3);
        const tx = clamped * stepX;
        const ty = clamped * stepY;
        const sc = 1 - clamped * 0.04;
        const op = clamped < 0.15 ? 1 : clamp(1 - clamped * 0.19, 0.35, 1);
        const z = Math.round(35 - clamped * 6);

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(0deg)`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(z);
        el.style.pointerEvents = 'auto';
      });

      if (progressBarRef.current && count > 1) {
        progressBarRef.current.style.transform = `scaleX(${clamp(floatIdx / (count - 1), 0, 1).toFixed(4)})`;
      }
    },
    [count, isMobile]
  );

  // Scroll-driven RAF loop: vertical page scrolling automatically glides the card deck sideways!
  useEffect(() => {
    if (!useScrollTrack) {
      applyDeckTransforms(activeIndexRef.current);
      return;
    }

    let rafId = 0;
    let lastDiscrete = activeIndexRef.current;

    const getNavOffset = () => (window.innerWidth >= 1024 ? 64 : 56);

    const updateTargetFromScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const navOffset = getNavOffset();
      const stickyHeight = window.innerHeight - navOffset;
      const scrollable = Math.max(1, track.offsetHeight - stickyHeight);
      const progress = clamp((navOffset - rect.top) / scrollable, 0, 1);
      targetFloatRef.current = progress * (count - 1);
    };

    const tick = () => {
      const target = targetFloatRef.current;
      const prev = currentFloatRef.current;
      const delta = target - prev;
      const next = Math.abs(delta) > 0.001 ? prev + delta * 0.16 : target;
      currentFloatRef.current = next;

      applyDeckTransforms(next);

      const discrete = clamp(Math.round(next), 0, count - 1);
      if (discrete !== lastDiscrete) {
        lastDiscrete = discrete;
        setActiveIndex(discrete);
      }

      rafId = requestAnimationFrame(tick);
    };

    updateTargetFromScroll();
    applyDeckTransforms(targetFloatRef.current);
    currentFloatRef.current = targetFloatRef.current;
    lastDiscrete = clamp(Math.round(targetFloatRef.current), 0, count - 1);
    setActiveIndex(lastDiscrete);

    window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
    window.addEventListener('resize', updateTargetFromScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateTargetFromScroll);
      window.removeEventListener('resize', updateTargetFromScroll);
    };
  }, [useScrollTrack, count, applyDeckTransforms]);

  // Keep transforms synced when activeIndex changes in non-scroll mode (reduced motion / single card)
  useEffect(() => {
    if (!useScrollTrack) {
      applyDeckTransforms(safeIndex);
    }
  }, [useScrollTrack, safeIndex, applyDeckTransforms]);

  // Smoothly scroll window to a specific card inside the scroll track (keeps scroll, buttons & pills in sync!)
  const scrollToCard = useCallback(
    (targetIdx: number) => {
      const clampedIdx = clamp(targetIdx, 0, count - 1);
      if (!useScrollTrack || !trackRef.current) {
        setActiveIndex(clampedIdx);
        applyDeckTransforms(clampedIdx);
        return;
      }

      const track = trackRef.current;
      const navOffset = window.innerWidth >= 1024 ? 64 : 56;
      const stickyHeight = window.innerHeight - navOffset;
      const scrollable = Math.max(1, track.offsetHeight - stickyHeight);
      const trackTopDoc = track.getBoundingClientRect().top + window.scrollY;
      const fraction = count > 1 ? clampedIdx / (count - 1) : 0;
      const targetScrollY = trackTopDoc - navOffset + fraction * scrollable;

      window.scrollTo({
        top: targetScrollY,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [count, useScrollTrack, applyDeckTransforms, reducedMotion]
  );

  const goNext = useCallback(() => {
    if (count <= 1) return;
    scrollToCard((safeIndex + 1) % count);
  }, [count, safeIndex, scrollToCard]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    scrollToCard((safeIndex - 1 + count) % count);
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

  if (count === 0) return null;

  // Dynamic scroll height: snappy ~36svh per transition so all cards breeze smoothly sideways as you scroll
  const trackHeightVh = Math.min(460, Math.max(150, (count - 1) * 36 + 100));

  return (
    <div className="space-y-6">
      {/* ════════════════════════════════════════════════════════════════
          DECK MODE: Scroll-Linked Sticky Horizontal Stacked Card Deck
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
            aria-label={`Scroll-linked project series deck, showing card ${safeIndex + 1} of ${count}.`}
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
                      <span>Scroll to flip cards sideways</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {count > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous project card"
                        className="btn-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface border border-line hover:border-line-strong hover:text-accent text-ink cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next project card"
                        className="btn-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface border border-line hover:border-line-strong hover:text-accent text-ink cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Segmented Toggle: Deck | All Grid */}
                  <div
                    role="group"
                    aria-label="Project layout view"
                    className="inline-flex items-center p-1 rounded-full bg-elevated border border-line"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('deck')}
                      aria-pressed={true}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-surface text-ink border border-line whitespace-nowrap cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Deck</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-pressed={false}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink-muted hover:text-ink border border-transparent whitespace-nowrap cursor-pointer"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>All Grid</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Scroll-Linked Layered Deck Stage */}
              <div className="relative w-full pb-9 sm:pb-10 pr-4 sm:pr-12 lg:pr-16">
                <div className="relative w-full grid">
                  {projects.map((project, idx) => {
                    const isFront = idx === safeIndex;
                    return (
                      <div
                        key={project.id}
                        ref={(el) => {
                          cardRefs.current[idx] = el;
                        }}
                        style={{
                          gridArea: '1 / 1',
                          transformOrigin: 'top right',
                          willChange: 'transform, opacity',
                        }}
                        onClick={() => {
                          if (!isFront) {
                            scrollToCard(idx);
                          }
                        }}
                        className={`w-full max-w-full ${
                          !isFront ? 'cursor-pointer select-none' : ''
                        }`}
                      >
                        <SpotlightCard
                          as="article"
                          className={`group rounded-3xl bg-surface border h-full min-h-[380px] sm:min-h-[395px] shadow-sm ${
                            isFront ? 'border-line-strong' : 'border-line'
                          }`}
                        >
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 p-5 sm:p-8 h-full items-stretch">
                            {/* Visual Side: 5 cols */}
                            <div className="lg:col-span-5 flex flex-col">
                              <ProjectVisualSlot project={project} />
                            </div>

                            {/* Details Side: 7 cols */}
                            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                              <div className="space-y-3">
                                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                                  <span className="font-mono text-accent font-semibold tabular-nums">
                                    {pad(idx + 1)}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  {project.liveUrl && (
                                    <>
                                      <span className="inline-flex items-center gap-1.5 text-live font-semibold">
                                        <span
                                          className="w-1.5 h-1.5 rounded-full bg-live animate-pulse"
                                          aria-hidden="true"
                                        />
                                        Live Demo
                                      </span>
                                      <span aria-hidden="true">·</span>
                                    </>
                                  )}
                                  <span className="text-accent">{project.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">{project.year}</span>
                                </div>

                                <div className="space-y-1">
                                  <h3 className="font-semibold text-xl sm:text-[1.75rem] text-ink leading-[1.1] tracking-[-0.03em]">
                                    {project.title}
                                  </h3>
                                  <p className="text-xs sm:text-sm font-medium text-ink-secondary">
                                    {project.tagline}
                                  </p>
                                </div>

                                <p className="text-xs sm:text-sm text-ink-secondary leading-[1.6] line-clamp-3">
                                  {project.summary}
                                </p>

                                <ul className="space-y-1.5 text-xs sm:text-[13px] text-ink-secondary hidden sm:block">
                                  {project.features.slice(0, 2).map((feat) => (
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
                                  {project.techPreview.join(' · ')}
                                </p>
                              </div>

                              <div className="pt-3.5 border-t border-line flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  {project.liveUrl && (
                                    <a
                                      href={project.liveUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-btn-bg text-btn-text hover:opacity-90 text-xs font-semibold whitespace-nowrap"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                      <span>Live Demo</span>
                                    </a>
                                  )}

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSelectProject(project);
                                    }}
                                    className="btn-press inline-flex items-center gap-1 px-4 py-2 rounded-full bg-elevated border border-line hover:border-line-strong text-ink hover:text-accent text-xs font-semibold cursor-pointer whitespace-nowrap"
                                  >
                                    <span>Read Case Study</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`${project.title} GitHub repository`}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap"
                                >
                                  <GithubIcon className="w-4 h-4" />
                                  <span className="hidden sm:inline">Source</span>
                                </a>
                              </div>
                            </div>
                          </div>
                        </SpotlightCard>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Deck Scroll Progress Hairline + Numbered Jump Strip */}
              {count > 1 && (
                <div className="space-y-3">
                  <div className="h-[2px] w-full rounded-full bg-line overflow-hidden">
                    <div
                      ref={progressBarRef}
                      style={{ transform: 'scaleX(0)' }}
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
              className="inline-flex items-center p-1 rounded-full bg-elevated border border-line"
            >
              <button
                type="button"
                onClick={() => setViewMode('deck')}
                aria-pressed={false}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink-muted hover:text-ink border border-transparent whitespace-nowrap cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Deck</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={true}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-surface text-ink border border-line whitespace-nowrap cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>All Grid</span>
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
                          <span className="inline-flex items-center gap-1.5 text-live font-semibold">
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-live animate-pulse"
                              aria-hidden="true"
                            />
                            Live Demo
                          </span>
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
