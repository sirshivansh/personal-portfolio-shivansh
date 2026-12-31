'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  LayoutGrid,
  Orbit,
} from 'lucide-react';
import { GithubIcon } from '@/components/ui/icons';
import { LiveBadge } from '@/components/live-badge';
import { ExplodedPreview } from '@/components/exploded-preview';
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

function rubberBand(value: number, min: number, max: number): number {
  if (value < min) {
    const over = min - value;
    return min - Math.log(1 + over * 2.1) * 0.28;
  }
  if (value > max) {
    const over = value - max;
    return max + Math.log(1 + over * 2.1) * 0.28;
  }
  return value;
}

export function ProjectDeck({
  projects,
  filterKey,
  onSelectProject,
  drawerOpen,
}: ProjectDeckProps) {
  const [viewMode, setViewMode] = useState<'curved' | 'grid'>('curved');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  const reducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const { playTick } = useMicroSfx();

  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const desktopCardRefs = useRef<(HTMLElement | null)[]>([]);
  const mobileCardRefs = useRef<(HTMLElement | null)[]>([]);

  // Mutable physics state stored strictly in refs for zero React re-render overhead during motion
  const physicsRef = useRef({
    pos: 0,
    vel: 0,
    targetPos: 0,
    activeIndex: 0,
    isDragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartPos: 0,
    lastPointerX: 0,
    lastPointerTime: 0,
    dragVel: 0,
    isProgrammatic: false,
    lastScrollChangeAt: 0,
    snapScheduled: false,
    rafId: 0,
    lastFrameTime: 0,
  });

  const snapTimerRef = useRef<number | null>(null);
  const progTimerRef = useRef<number | null>(null);

  const count = projects.length;
  const safeIndex = count > 0 ? clamp(activeIndex, 0, count - 1) : 0;

  // Desktop vertical scroll auto-glides the curved gallery horizontally (zero wheel hijack)
  const useDesktopScrollDrive =
    viewMode === 'curved' && count > 1 && isDesktop && !reducedMotion;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const applyDesktopTransforms = useCallback(
    (pos: number, vel: number) => {
      const bankDeg = clamp(vel * 4.2, -5.5, 5.5);

      for (let idx = 0; idx < count; idx++) {
        const el = desktopCardRefs.current[idx];
        if (!el) continue;

        const offset = idx - pos;
        const absOff = Math.abs(offset);

        if (absOff > 3.35) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          el.style.visibility = 'hidden';
          continue;
        }

        el.style.visibility = 'visible';
        el.style.pointerEvents = absOff < 2.2 ? 'auto' : 'none';

        const tx = offset * 432;
        const tz = -Math.pow(absOff, 1.48) * 148;
        const ty = Math.pow(absOff, 1.62) * 18;
        const rotY = clamp(-offset * 20.5 + bankDeg * Math.max(0.25, 1 - absOff * 0.2), -52, 52);
        const scale = clamp(1 - absOff * 0.115, 0.68, 1);
        const opacity = clamp(1 - Math.max(0, absOff - 1.05) * 0.45, 0, 1);
        const zIndex = Math.round(100 - absOff * 18);

        el.style.transform = reducedMotion
          ? `translate3d(${tx.toFixed(1)}px, 0, 0)`
          : `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      }

      if (progressBarRef.current) {
        const ratio = count > 1 ? clamp((pos + 1) / count, 0, 1) : 1;
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    },
    [count, reducedMotion]
  );

  const applyMobileTransforms = useCallback(
    (pos: number) => {
      for (let idx = 0; idx < count; idx++) {
        const el = mobileCardRefs.current[idx];
        if (!el) continue;

        const dist = idx - pos;
        const absDist = Math.abs(dist);
        const scale = clamp(1 - absDist * 0.055, 0.89, 1);
        const rotY = clamp(-dist * 7.5, -13, 13);
        const opacity = clamp(1 - Math.max(0, absDist - 0.6) * 0.22, 0.72, 1);

        el.style.transform = reducedMotion
          ? 'none'
          : `rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
      }

      if (progressBarRef.current) {
        const ratio = count > 1 ? clamp((pos + 1) / count, 0, 1) : 1;
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    },
    [count, reducedMotion]
  );

  const clearTimers = () => {
    if (snapTimerRef.current !== null) {
      window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = null;
    }
    if (progTimerRef.current !== null) {
      window.clearTimeout(progTimerRef.current);
      progTimerRef.current = null;
    }
  };

  useEffect(() => {
    const updateViewport = () => setIsDesktop(window.innerWidth >= 1024);
    updateViewport();
    window.addEventListener('resize', updateViewport, { passive: true });
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  // Reset gallery cleanly on category switch
  useEffect(() => {
    clearTimers();
    const p = physicsRef.current;
    p.pos = 0;
    p.vel = 0;
    p.targetPos = 0;
    p.activeIndex = 0;
    p.isDragging = false;
    p.isProgrammatic = false;
    setActiveIndex(0);
    if (mobileScrollRef.current) {
      mobileScrollRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    applyDesktopTransforms(0, 0);
    applyMobileTransforms(0);
  }, [filterKey, applyDesktopTransforms, applyMobileTransforms]);

  const scrollTrackToIndex = useCallback(
    (clampedIdx: number, duration = 0.56) => {
      if (!useDesktopScrollDrive || !trackRef.current) return;
      const track = trackRef.current;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const trackTopDoc = track.getBoundingClientRect().top + window.scrollY;
      const fraction = count > 1 ? clampedIdx / (count - 1) : 0;
      const targetY = Math.max(0, trackTopDoc + fraction * scrollable);

      const p = physicsRef.current;
      p.isProgrammatic = true;
      p.targetPos = clampedIdx;
      scrollTo(targetY, { offset: 0, duration });

      if (progTimerRef.current !== null) window.clearTimeout(progTimerRef.current);
      progTimerRef.current = window.setTimeout(() => {
        p.isProgrammatic = false;
      }, Math.round(duration * 1000) + 90);
    },
    [count, useDesktopScrollDrive, scrollTo]
  );

  // Damped spring simulation loop synced with Lenis vertical scroll + pointer drag momentum
  useEffect(() => {
    if (!useDesktopScrollDrive) {
      if (isDesktop && viewMode === 'curved') {
        applyDesktopTransforms(physicsRef.current.pos, 0);
      }
      return;
    }

    const p = physicsRef.current;
    const maxIdx = Math.max(0, count - 1);

    // Initialize from current scroll position immediately
    const initialTarget = clamp(scrollYProgress.get(), 0, 1) * maxIdx;
    p.pos = initialTarget;
    p.targetPos = initialTarget;
    p.vel = 0;
    p.lastFrameTime = performance.now();
    applyDesktopTransforms(p.pos, 0);

    const startLoop = () => {
      if (p.rafId !== 0) return;
      p.lastFrameTime = performance.now();
      p.rafId = requestAnimationFrame(step);
    };

    const step = (now: number) => {
      const dt = clamp((now - p.lastFrameTime) / 1000, 0.004, 0.048);
      p.lastFrameTime = now;

      if (p.isDragging) {
        // Follow pointer smoothly with slight taut feel during active drag
        const diff = p.targetPos - p.pos;
        p.vel = diff / Math.max(dt, 0.016);
        p.pos += diff * 0.42;
      } else {
        // Critically-damped spring physics (silky settle with zero mush or jitter)
        const stiffness = 135;
        const damping = 21;
        const force = (p.targetPos - p.pos) * stiffness;
        const drag = p.vel * damping;
        p.vel += (force - drag) * dt;
        p.pos += p.vel * dt;
      }

      const nearest = clamp(Math.round(p.pos), 0, maxIdx);
      if (nearest !== p.activeIndex) {
        p.activeIndex = nearest;
        setActiveIndex(nearest);
        playTick();
      }

      applyDesktopTransforms(p.pos, p.vel);

      const settled =
        !p.isDragging &&
        Math.abs(p.targetPos - p.pos) < 0.0008 &&
        Math.abs(p.vel) < 0.004;

      if (settled) {
        p.pos = p.targetPos;
        p.vel = 0;
        applyDesktopTransforms(p.pos, 0);
        p.rafId = 0;
        return;
      }

      p.rafId = requestAnimationFrame(step);
    };

    const scheduleMagneticSnap = () => {
      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(() => {
        if (p.isDragging || p.isProgrammatic || !trackRef.current) return;

        // Only snap when actively inside the curved gallery's sticky viewport band
        const rect = trackRef.current.getBoundingClientRect();
        const inStickyZone = rect.top <= 4 && rect.bottom >= window.innerHeight - 4;
        if (!inStickyZone) return;

        const currentFrac = clamp(scrollYProgress.get(), 0, 1);
        const exactPos = currentFrac * maxIdx;
        const nearestIdx = clamp(Math.round(exactPos), 0, maxIdx);

        // Already dead-center? Skip unnecessary micro-scroll
        if (Math.abs(exactPos - nearestIdx) < 0.035) return;

        scrollTrackToIndex(nearestIdx, 0.44);
      }, 175);
    };

    const unsub = scrollYProgress.on('change', (latest) => {
      if (p.isProgrammatic || p.isDragging) return;
      p.targetPos = clamp(latest, 0, 1) * maxIdx;
      p.lastScrollChangeAt = performance.now();
      startLoop();
      scheduleMagneticSnap();
    });

    // Attach startLoop trigger for external drag/jump handlers via custom property
    if (stageRef.current) {
      (stageRef.current as HTMLDivElement & { __startSpring?: () => void }).__startSpring = startLoop;
    }

    return () => {
      if (p.rafId !== 0) {
        cancelAnimationFrame(p.rafId);
        p.rafId = 0;
      }
      clearTimers();
      unsub();
    };
  }, [
    useDesktopScrollDrive,
    isDesktop,
    viewMode,
    count,
    scrollYProgress,
    applyDesktopTransforms,
    scrollTrackToIndex,
    playTick,
  ]);

  // Desktop horizontal two-finger trackpad / Shift+Wheel glide (does NOT hijack vertical page scroll!)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !useDesktopScrollDrive) return;

    let wheelAccum = 0;
    let wheelTimer: number | null = null;

    const onWheel = (e: WheelEvent) => {
      const isHorizontalIntent =
        e.shiftKey || (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15 && Math.abs(e.deltaX) > 4);
      if (!isHorizontalIntent) return;

      e.preventDefault();
      const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      wheelAccum += rawDelta;

      if (wheelTimer !== null) window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        const p = physicsRef.current;
        const maxIdx = Math.max(0, count - 1);
        const step = Math.abs(wheelAccum) > 160 ? Math.sign(wheelAccum) * 2 : Math.sign(wheelAccum);
        const target = clamp(p.activeIndex + step, 0, maxIdx);
        wheelAccum = 0;
        if (target !== p.activeIndex) {
          scrollTrackToIndex(target, 0.56);
        }
      }, 65);
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      stage.removeEventListener('wheel', onWheel);
      if (wheelTimer !== null) window.clearTimeout(wheelTimer);
    };
  }, [useDesktopScrollDrive, count, scrollTrackToIndex]);

  // Sync horizontal touch-swipe scroll on mobile / tablet with RAF throttling
  const mobileRafRef = useRef(0);
  const handleMobileScroll = useCallback(() => {
    if (mobileRafRef.current !== 0) return;
    mobileRafRef.current = requestAnimationFrame(() => {
      mobileRafRef.current = 0;
      const el = mobileScrollRef.current;
      if (!el || count <= 1) return;

      const first = el.firstElementChild as HTMLElement | null;
      const gapPx = 16;
      const cardStride = first ? first.offsetWidth + gapPx : 320;
      const rawPos = clamp(el.scrollLeft / Math.max(1, cardStride), 0, count - 1);

      physicsRef.current.pos = rawPos;
      applyMobileTransforms(rawPos);

      const nearest = clamp(Math.round(rawPos), 0, count - 1);
      if (nearest !== physicsRef.current.activeIndex) {
        physicsRef.current.activeIndex = nearest;
        setActiveIndex(nearest);
        playTick();
      }
    });
  }, [count, applyMobileTransforms, playTick]);

  // Initialize mobile card arc angles on mount / mode switch
  useEffect(() => {
    if (isDesktop || viewMode !== 'curved') return;
    applyMobileTransforms(physicsRef.current.pos);
    return () => {
      if (mobileRafRef.current !== 0) {
        cancelAnimationFrame(mobileRafRef.current);
        mobileRafRef.current = 0;
      }
    };
  }, [isDesktop, viewMode, count, applyMobileTransforms]);

  const jumpToIndex = useCallback(
    (targetIdx: number) => {
      const maxIdx = Math.max(0, count - 1);
      const clampedIdx = clamp(targetIdx, 0, maxIdx);
      const p = physicsRef.current;

      if (clampedIdx !== p.activeIndex) {
        playTick();
      }
      p.activeIndex = clampedIdx;
      p.targetPos = clampedIdx;
      setActiveIndex(clampedIdx);

      // Mobile native snap scroll
      if (!isDesktop && mobileScrollRef.current) {
        const el = mobileScrollRef.current;
        const first = el.firstElementChild as HTMLElement | null;
        const cardStride = first ? first.offsetWidth + 16 : 320;
        el.scrollTo({
          left: clampedIdx * cardStride,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
        return;
      }

      // Desktop scroll-track sync via Lenis + spring loop
      if (useDesktopScrollDrive) {
        scrollTrackToIndex(clampedIdx, 0.58);
        (stageRef.current as (HTMLDivElement & { __startSpring?: () => void }) | null)?.__startSpring?.();
      } else {
        p.pos = clampedIdx;
        p.vel = 0;
        applyDesktopTransforms(clampedIdx, 0);
      }
    },
    [count, isDesktop, useDesktopScrollDrive, reducedMotion, scrollTrackToIndex, applyDesktopTransforms, playTick]
  );

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    jumpToIndex((safeIndex - 1 + count) % count);
  }, [count, safeIndex, jumpToIndex]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    jumpToIndex((safeIndex + 1) % count);
  }, [count, safeIndex, jumpToIndex]);

  // Keep pill jump strip scrolled horizontally without hijacking vertical scroll
  useEffect(() => {
    if (viewMode !== 'curved' || !stripRef.current) return;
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
    if (drawerOpen || viewMode !== 'curved' || count <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  // Velocity-weighted elastic drag + flick momentum on desktop curved stage
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDesktop || e.button !== 0 || count <= 1) return;
    if ((e.target as HTMLElement).closest('a, button')) return;

    clearTimers();
    const p = physicsRef.current;
    p.isDragging = true;
    p.dragMoved = false;
    p.dragStartX = e.clientX;
    p.dragStartPos = p.pos;
    p.lastPointerX = e.clientX;
    p.lastPointerTime = performance.now();
    p.dragVel = 0;

    (stageRef.current as (HTMLDivElement & { __startSpring?: () => void }) | null)?.__startSpring?.();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.isDragging) return;

    const now = performance.now();
    const dxTotal = e.clientX - p.dragStartX;
    if (Math.abs(dxTotal) > 6) p.dragMoved = true;

    const dt = Math.max(8, now - p.lastPointerTime);
    const instantVel = (e.clientX - p.lastPointerX) / dt; // px / ms
    p.dragVel = p.dragVel * 0.55 + instantVel * 0.45;
    p.lastPointerX = e.clientX;
    p.lastPointerTime = now;

    // Elastic rubber-banding past ends for physical feel
    const rawTarget = p.dragStartPos - dxTotal / 410;
    p.targetPos = rubberBand(rawTarget, 0, count - 1);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.isDragging) return;

    p.isDragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!p.dragMoved) return;

    // Project flick velocity so crisp swipes glide 1–2 cards effortlessly
    const flickCards = clamp(-p.dragVel * 1.15, -2.2, 2.2);
    const projected = p.pos + flickCards;
    const targetIdx = clamp(Math.round(projected), 0, count - 1);

    scrollTrackToIndex(targetIdx, Math.abs(targetIdx - p.pos) > 1.2 ? 0.62 : 0.46);
    (stageRef.current as (HTMLDivElement & { __startSpring?: () => void }) | null)?.__startSpring?.();
  };

  if (count === 0) return null;

  const trackHeightSvH = Math.min(440, Math.max(200, count * 38 + 60));

  return (
    <div className="space-y-6">
      {/* ════════════════════════════════════════════════════════════════
          CURVED GALLERY MODE: Auto-Scrolls on Desktop + Swipeable on Mobile
         ════════════════════════════════════════════════════════════════ */}
      {viewMode === 'curved' && (
        <div
          ref={trackRef}
          style={useDesktopScrollDrive ? { height: `${trackHeightSvH}svh` } : undefined}
          className="relative w-full"
        >
          <div
            onKeyDown={handleKeyDown}
            tabIndex={0}
            aria-label={`Curved project gallery showing ${count} projects, active ${safeIndex + 1} of ${count}.`}
            className={`${
              useDesktopScrollDrive
                ? 'sticky top-0 min-h-[100svh] flex flex-col justify-center pt-16 pb-8'
                : 'relative py-4'
            } w-full focus-visible:outline-2 focus-visible:outline-accent rounded-3xl`}
          >
            <div className="w-full space-y-6">
              {/* Header & View Controls — minimal, zero cluttered instruction copy */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-elevated border border-line text-[11px] font-mono text-ink-secondary tabular-nums">
                    <span className="text-accent font-semibold">
                      {pad(safeIndex + 1)}
                    </span>
                    <span aria-hidden="true" className="text-ink-muted">/</span>
                    <span>{pad(count)}</span>
                  </div>

                  {count > 1 && !reducedMotion && (
                    <span
                      className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-full text-accent/80"
                      aria-hidden="true"
                      title="Scroll down to browse"
                    >
                      <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {count > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous project"
                        className="btn-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface border border-line hover:border-accent/65 hover:bg-accent-soft hover:text-accent text-ink cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next project"
                        className="btn-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface border border-line hover:border-accent/65 hover:bg-accent-soft hover:text-accent text-ink cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Mode Switch: Curved Gallery | All Grid */}
                  <div
                    role="group"
                    aria-label="Project gallery view mode"
                    className="relative inline-flex items-center p-1 rounded-full bg-elevated border border-line"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playTick();
                        setViewMode('curved');
                      }}
                      aria-pressed={true}
                      className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink whitespace-nowrap cursor-pointer"
                    >
                      <motion.span
                        layoutId="deck-view-mode-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 rounded-full bg-surface border border-line shadow-xs z-0"
                      />
                      <Orbit className="relative z-10 w-3.5 h-3.5 text-accent" />
                      <span className="relative z-10">Curved</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playTick();
                        setViewMode('grid');
                      }}
                      aria-pressed={false}
                      className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap cursor-pointer"
                    >
                      <LayoutGrid className="relative z-10 w-3.5 h-3.5" />
                      <span className="relative z-10">All Grid</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* DESKTOP: 3D Cylindrical Curved Arc Gallery Stage (Spring + Magnetic Detent) */}
              <div
                ref={stageRef}
                data-cursor="DRAG ↔"
                className="hidden lg:block relative w-full h-[515px] overflow-x-clip overflow-y-visible cursor-grab active:cursor-grabbing select-none"
                style={{ perspective: reducedMotion ? undefined : '1450px' }}
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={handleStagePointerUp}
                onPointerCancel={handleStagePointerUp}
              >
                <div
                  className="relative w-full h-full flex items-center justify-center"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {projects.map((project, idx) => {
                    const isCenter = idx === safeIndex;

                    return (
                      <article
                        key={project.id}
                        ref={(el) => {
                          desktopCardRefs.current[idx] = el;
                        }}
                        data-cursor={isCenter ? 'VIEW ↗' : 'SNAP →'}
                        onClick={() => {
                          if (physicsRef.current.dragMoved) return;
                          if (!isCenter) jumpToIndex(idx);
                          else onSelectProject(project);
                        }}
                        style={{ transformStyle: 'preserve-3d' }}
                        className={`group absolute w-[410px] rounded-3xl border p-6 transition-[border-color,box-shadow,background-color] duration-300 will-change-transform cursor-pointer ${
                          isCenter
                            ? 'bg-surface border-accent/60 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.72)]'
                            : 'bg-surface/92 border-line hover:border-line-strong shadow-xl'
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-ink-muted">
                            <span className="inline-flex items-center gap-2 min-w-0 truncate">
                              <span className="text-accent font-semibold tabular-nums">
                                {pad(idx + 1)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{project.category}</span>
                            </span>
                            {project.liveUrl ? (
                              <LiveBadge tone="live" label="Live" className="font-semibold shrink-0" />
                            ) : (
                              <span className="tabular-nums shrink-0">{project.year}</span>
                            )}
                          </div>

                          {/* Interactive 3D Exploded Layer Preview */}
                          <ExplodedPreview project={project} compact />

                          <div className="space-y-1.5">
                            <h3 className="font-semibold text-xl text-ink leading-tight tracking-[-0.025em] truncate">
                              {project.title}
                            </h3>
                            <p className="text-xs font-medium text-accent line-clamp-1">
                              {project.tagline}
                            </p>
                            <p className="text-xs text-ink-secondary leading-relaxed line-clamp-2">
                              {project.summary}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-btn-bg text-btn-text text-[11px] font-semibold hover:opacity-90 whitespace-nowrap"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>Live</span>
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectProject(project);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-elevated border border-line hover:border-accent/60 text-ink hover:text-accent text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                              >
                                <span>Case Study</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </button>
                            </div>
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`${project.title} on GitHub`}
                              className="text-ink-muted hover:text-ink p-1"
                            >
                              <GithubIcon className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* MOBILE & TABLET: RAF-Synced Smooth Horizontal Touch-Swipe Curved Gallery */}
              <div className="lg:hidden">
                <div
                  ref={mobileScrollRef}
                  onScroll={handleMobileScroll}
                  className="flex gap-4 overflow-x-auto snap-x snap-mandatory overscroll-x-contain pb-4 pt-2 px-[7.5vw] sm:px-2 no-scrollbar -mx-1"
                  style={{ perspective: '1050px', WebkitOverflowScrolling: 'touch' }}
                >
                  {projects.map((project, idx) => {
                    const isActiveMobile = idx === safeIndex;
                    return (
                      <article
                        key={project.id}
                        ref={(el) => {
                          mobileCardRefs.current[idx] = el;
                        }}
                        className={`group snap-center snap-always shrink-0 w-[85vw] max-w-[360px] rounded-3xl bg-surface border p-5 shadow-lg will-change-transform flex flex-col justify-between gap-4 transition-colors duration-200 ${
                          isActiveMobile ? 'border-accent/55' : 'border-line-strong/70'
                        }`}
                      >
                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-ink-muted">
                            <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                              <span className="text-accent font-semibold tabular-nums">
                                {pad(idx + 1)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{project.category}</span>
                            </span>
                            {project.liveUrl ? (
                              <LiveBadge tone="live" label="Live" className="font-semibold shrink-0" />
                            ) : (
                              <span className="tabular-nums shrink-0">{project.year}</span>
                            )}
                          </div>

                          <ExplodedPreview project={project} compact />

                          <div className="space-y-1">
                            <h3 className="font-semibold text-lg text-ink leading-tight tracking-[-0.02em]">
                              {project.title}
                            </h3>
                            <p className="text-xs font-medium text-accent line-clamp-1">
                              {project.tagline}
                            </p>
                            <p className="text-xs text-ink-secondary leading-relaxed line-clamp-2">
                              {project.summary}
                            </p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-btn-bg text-btn-text text-[11px] font-semibold whitespace-nowrap"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Live</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => onSelectProject(project)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-elevated border border-line text-ink text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                            >
                              <span>Case Study</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          </div>
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} on GitHub`}
                            className="text-ink-muted hover:text-ink p-1"
                          >
                            <GithubIcon className="w-4 h-4" />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* Curved Gallery 1:1 Progress Rail + Numbered Jump Strip */}
              {count > 1 && (
                <div className="space-y-3">
                  <div className="h-[2px] w-full rounded-full bg-line overflow-hidden">
                    <div
                      ref={progressBarRef}
                      style={{ transform: `scaleX(${clamp(1 / count, 0, 1)})` }}
                      className="h-full w-full origin-left bg-accent will-change-transform"
                    />
                  </div>

                  <div
                    ref={stripRef}
                    role="tablist"
                    aria-label="Jump to project in gallery"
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
                          onClick={() => jumpToIndex(idx)}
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
          ALL GRID MODE: Quick Scan 2-Column Bento Grid with Exploded Views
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
              aria-label="Project gallery view mode"
              className="relative inline-flex items-center p-1 rounded-full bg-elevated border border-line"
            >
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setViewMode('curved');
                }}
                aria-pressed={false}
                className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap cursor-pointer"
              >
                <Orbit className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">Curved</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setViewMode('grid');
                }}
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
              <article
                key={project.id}
                data-cursor="VIEW ↗"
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
                className="group p-6 sm:p-7 rounded-2xl bg-surface border border-line hover:border-accent/50 hover:-translate-y-0.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-accent flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <ExplodedPreview project={project} compact />

                  <div className="space-y-2.5">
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
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
