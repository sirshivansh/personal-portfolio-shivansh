'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Download, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/icons';
import { useScroll } from 'framer-motion';
import { aboutContent, heroProof, siteConfig } from '@/lib/data';
import { TOTAL_FRAMES, getFrameUrl } from '@/lib/frame-manifest';
import { useFramePreloader } from '@/hooks/useFramePreloader';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { LiveBadge } from '@/components/live-badge';
import { GlassTooltip } from '@/components/glass-tooltip';
import { MagneticButton } from '@/components/magnetic-button';
import { SettlingGridCanvas } from '@/components/settling-grid-canvas';

function drawAdaptiveFrame(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  fitMode: 'fill-height' | 'mobile-hero'
): boolean {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx || !img.complete || img.naturalWidth === 0) return false;

  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;

  // Keep crisp native Retina detail up to 2.5x without excessive GPU fill cost
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = fitMode === 'fill-height' ? 'high' : 'medium';

  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const imgRatio = imgW / imgH;

  let renderW: number;
  let renderH: number;

  if (fitMode === 'fill-height') {
    renderH = rect.height;
    renderW = renderH * imgRatio;
  } else {
    // Mobile: fill portrait height generously so head/face/expression stay large & ultra-crisp
    renderH = Math.max(rect.height, (rect.width / imgRatio) * 1.15);
    // Prevent excessive zoom on ultra-tall screens
    renderH = Math.min(renderH, rect.height * 1.12);
    renderW = renderH * imgRatio;
  }

  const offsetX = (rect.width - renderW) / 2;
  const offsetY = rect.height - renderH;
  ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
  ctx.restore();
  return true;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function HeroAboutStage() {
  const reducedMotion = useReducedMotion();
  const { firstFrameReady, getBestFrame } = useFramePreloader(!reducedMotion);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const mobileStageRef = useRef<HTMLDivElement | null>(null);
  const desktopCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mobileCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const beat1Ref = useRef<HTMLDivElement | null>(null);
  const beat2Ref = useRef<HTMLDivElement | null>(null);
  const beat3Ref = useRef<HTMLDivElement | null>(null);

  const mobileBeat1Ref = useRef<HTMLDivElement | null>(null);
  const mobileBeat2Ref = useRef<HTMLDivElement | null>(null);
  const mobileProgressBarRef = useRef<HTMLDivElement | null>(null);
  const mobileHintRef = useRef<HTMLDivElement | null>(null);

  const currentProgressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const mobileCurrentProgressRef = useRef(0);
  const mobileTargetProgressRef = useRef(0);

  const lastDesktopFrameRef = useRef<HTMLImageElement | null>(null);
  const lastMobileFrameRef = useRef<HTMLImageElement | null>(null);
  const lastDesktopSizeRef = useRef('');
  const lastMobileSizeRef = useRef('');

  const [activeBeat, setActiveBeat] = useState<1 | 2 | 3>(1);
  const [canvasPainted, setCanvasPainted] = useState(false);

  // Desktop sticky track (0 -> 1 across 260svh)
  const { scrollYProgress: desktopScrollProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  // Mobile sticky track (0 -> 1 across 260svh so EVERY frame 0..151 plays completely before releasing!)
  const { scrollYProgress: mobileScrollProgress } = useScroll({
    target: mobileStageRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let isHeroVisible = true;
    let lastBeat: 1 | 2 | 3 = 1;
    let hasPaintedOnce = false;

    const markPainted = () => {
      if (!hasPaintedOnce) {
        hasPaintedOnce = true;
        setCanvasPainted(true);
      }
    };

    const scheduleTick = () => {
      if (!rafId && isHeroVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const unsubDesktop = desktopScrollProgress.on('change', (latest) => {
      targetProgressRef.current = clamp(latest, 0, 1);
      scheduleTick();
    });

    const unsubMobile = mobileScrollProgress.on('change', (latest) => {
      mobileTargetProgressRef.current = clamp(latest, 0, 1);
      scheduleTick();
    });

    const handleResize = () => {
      lastDesktopSizeRef.current = '';
      lastMobileSizeRef.current = '';
      if (window.innerWidth >= 1024) {
        targetProgressRef.current = clamp(desktopScrollProgress.get(), 0, 1);
      } else {
        mobileTargetProgressRef.current = clamp(mobileScrollProgress.get(), 0, 1);
      }
      scheduleTick();
    };

    const tick = () => {
      rafId = 0;
      let needsMore = false;

      if (window.innerWidth >= 1024) {
        const target = targetProgressRef.current;
        const prev = currentProgressRef.current;
        const diff = target - prev;
        const p = Math.abs(diff) > 0.0004 ? prev + diff * 0.2 : target;
        if (Math.abs(target - p) > 0.0004) needsMore = true;
        currentProgressRef.current = p;

        const frameIdx = Math.round(p * (TOTAL_FRAMES - 1));
        const img = getBestFrame(frameIdx);
        const canvas = desktopCanvasRef.current;
        if (canvas && img) {
          const sizeKey = `${canvas.clientWidth}x${canvas.clientHeight}`;
          if (img !== lastDesktopFrameRef.current || sizeKey !== lastDesktopSizeRef.current) {
            if (drawAdaptiveFrame(canvas, img, 'fill-height')) {
              lastDesktopFrameRef.current = img;
              lastDesktopSizeRef.current = sizeKey;
              markPainted();
            }
          }
        }

        const b1 = 1 - smoothstep(0.18, 0.34, p);
        if (beat1Ref.current) {
          beat1Ref.current.style.opacity = b1.toFixed(3);
          beat1Ref.current.style.transform = `translate3d(0, ${(-p * 52 - smoothstep(0.18, 0.36, p) * 16).toFixed(1)}px, 0)`;
        }

        const b2In = smoothstep(0.30, 0.44, p);
        const b2Out = 1 - smoothstep(0.60, 0.72, p);
        const b2 = b2In * b2Out;
        if (beat2Ref.current) {
          beat2Ref.current.style.opacity = b2.toFixed(3);
          const y2 = (1 - b2In) * 28 - (1 - b2Out) * 24;
          beat2Ref.current.style.transform = `translate3d(0, ${y2.toFixed(1)}px, 0)`;
        }

        const b3 = smoothstep(0.68, 0.82, p);
        if (beat3Ref.current) {
          beat3Ref.current.style.opacity = b3.toFixed(3);
          beat3Ref.current.style.transform = `translate3d(0, ${((1 - b3) * 28).toFixed(1)}px, 0)`;
        }

        const nextBeat: 1 | 2 | 3 = p < 0.32 ? 1 : p < 0.68 ? 2 : 3;
        if (nextBeat !== lastBeat) {
          lastBeat = nextBeat;
          setActiveBeat(nextBeat);
        }
      } else {
        // Mobile: snappy direct lerp + demand-driven rAF (sleeps completely when idle!)
        const target = mobileTargetProgressRef.current;
        const prev = mobileCurrentProgressRef.current;
        const diff = target - prev;
        const p = Math.abs(diff) > 0.0008 ? prev + diff * 0.28 : target;
        if (Math.abs(target - p) > 0.0008) needsMore = true;
        mobileCurrentProgressRef.current = p;

        const frameIdx = Math.round(p * (TOTAL_FRAMES - 1));
        const img = getBestFrame(frameIdx);
        const canvas = mobileCanvasRef.current;
        if (canvas && img) {
          const sizeKey = `${canvas.clientWidth}x${canvas.clientHeight}`;
          if (img !== lastMobileFrameRef.current || sizeKey !== lastMobileSizeRef.current) {
            if (drawAdaptiveFrame(canvas, img, 'mobile-hero')) {
              lastMobileFrameRef.current = img;
              lastMobileSizeRef.current = sizeKey;
              markPainted();
            }
          }
        }

        if (mobileProgressBarRef.current) {
          mobileProgressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }

        if (mobileHintRef.current) {
          const hintOpacity = 1 - smoothstep(0.05, 0.22, p);
          mobileHintRef.current.style.opacity = hintOpacity.toFixed(3);
        }

        const mb1 = 1 - smoothstep(0.30, 0.48, p);
        if (mobileBeat1Ref.current) {
          mobileBeat1Ref.current.style.opacity = mb1.toFixed(3);
          mobileBeat1Ref.current.style.transform = `translate3d(0, ${((1 - mb1) * 16).toFixed(1)}px, 0)`;
          mobileBeat1Ref.current.style.pointerEvents = mb1 > 0.25 ? 'auto' : 'none';
        }

        const mb2 = smoothstep(0.62, 0.80, p);
        if (mobileBeat2Ref.current) {
          mobileBeat2Ref.current.style.opacity = mb2.toFixed(3);
          mobileBeat2Ref.current.style.transform = `translate3d(0, ${((1 - mb2) * 18).toFixed(1)}px, 0)`;
          mobileBeat2Ref.current.style.pointerEvents = mb2 > 0.25 ? 'auto' : 'none';
        }
      }

      if (needsMore && isHeroVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const homeEl = document.getElementById('home');
    const io =
      homeEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isHeroVisible = entry.isIntersecting;
              if (isHeroVisible) scheduleTick();
            },
            { rootMargin: '100px' }
          )
        : null;
    if (io && homeEl) io.observe(homeEl);

    targetProgressRef.current = clamp(desktopScrollProgress.get(), 0, 1);
    currentProgressRef.current = targetProgressRef.current;
    mobileTargetProgressRef.current = clamp(mobileScrollProgress.get(), 0, 1);
    mobileCurrentProgressRef.current = mobileTargetProgressRef.current;

    window.addEventListener('resize', handleResize, { passive: true });
    scheduleTick();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      unsubDesktop();
      unsubMobile();
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion, desktopScrollProgress, mobileScrollProgress, getBestFrame]);

  // Paint Frame 0 immediately as soon as preloader resolves (no blank flash)
  useEffect(() => {
    if (!firstFrameReady || reducedMotion) return;
    const f0 = getBestFrame(0);
    if (!f0) return;

    let painted = false;
    if (desktopCanvasRef.current && window.innerWidth >= 1024) {
      if (drawAdaptiveFrame(desktopCanvasRef.current, f0, 'fill-height')) {
        lastDesktopFrameRef.current = f0;
        lastDesktopSizeRef.current = `${desktopCanvasRef.current.clientWidth}x${desktopCanvasRef.current.clientHeight}`;
        painted = true;
      }
    }
    if (mobileCanvasRef.current && window.innerWidth < 1024) {
      if (drawAdaptiveFrame(mobileCanvasRef.current, f0, 'mobile-hero')) {
        lastMobileFrameRef.current = f0;
        lastMobileSizeRef.current = `${mobileCanvasRef.current.clientWidth}x${mobileCanvasRef.current.clientHeight}`;
        painted = true;
      }
    }
    if (painted) setCanvasPainted(true);
  }, [firstFrameReady, reducedMotion, getBestFrame]);

  const frameZeroUrl = getFrameUrl(0);

  return (
    <div id="home" className="relative w-full bg-canvas">
      {/* ══════════════════════════════════════════════════════════════
          DESKTOP (>= 1024px): Sticky Hero + About Scrollytelling Stage
         ══════════════════════════════════════════════════════════════ */}
      <div
        ref={stageRef}
        className={`hidden lg:block relative w-full ${
          reducedMotion ? 'h-auto' : 'h-[260svh]'
        }`}
      >
        {!reducedMotion && (
          <div
            id="about"
            className="pointer-events-none absolute top-[92svh] left-0 h-px w-px"
            aria-hidden="true"
          />
        )}

        <div
          className={`${
            reducedMotion
              ? 'relative h-[100svh] min-h-[640px]'
              : 'sticky top-0 h-[100svh] min-h-[600px] overflow-hidden'
          } w-full bg-canvas`}
        >
          <div
            className="pointer-events-none absolute inset-0 z-0 hidden dark:block portrait-spotlight-dark"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 z-0 dark:hidden"
            style={{
              background:
                'radial-gradient(ellipse 52% 60% at 50% 48%, rgba(0, 113, 227, 0.045) 0%, transparent 72%)',
            }}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
            <SettlingGridCanvas />
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-16 bottom-0 z-10 flex items-end justify-center overflow-hidden">
            <div className="relative h-full aspect-[16/9] max-w-none shrink-0">
              <div className="relative w-full h-full">
                <img
                  src={frameZeroUrl}
                  alt={siteConfig.name}
                  className="w-full h-full object-cover object-bottom select-none"
                  draggable={false}
                  style={{ opacity: reducedMotion || !canvasPainted ? 1 : 0 }}
                />
                {!reducedMotion && (
                  <canvas
                    ref={desktopCanvasRef}
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full"
                    style={{ opacity: canvasPainted ? 1 : 0 }}
                  />
                )}
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 portrait-bottom-fade-light dark:hidden" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 hidden dark:block portrait-bottom-fade-dark" />
            </div>
          </div>

          {/* Beat 1: Hero */}
          <div
            ref={beat1Ref}
            className="pointer-events-none absolute inset-x-0 top-16 bottom-0 z-20 flex items-center"
          >
            <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-14 flex items-center justify-between gap-6">
              <div
                className={`w-[245px] lg:w-[265px] xl:w-[340px] min-w-0 space-y-5 ${
                  activeBeat === 1 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] tracking-[0.06em] text-ink-muted/80 uppercase">
                    19.07°N 72.87°E · MUMBAI · SYS_READY
                  </p>
                  <p className="text-[13px] font-medium tracking-[-0.01em] text-accent flex items-center gap-2">
                    <LiveBadge tone="accent" />
                    <span>{siteConfig.status}</span>
                  </p>
                </div>

                <h1 className="font-semibold text-ink text-[clamp(2.4rem,4vw,4rem)] leading-[1.02] tracking-[-0.04em] text-balance">
                  Shivansh Mishra.
                </h1>

                <p className="text-sm xl:text-[15px] font-medium text-ink-secondary leading-snug tracking-[-0.01em]">
                  {siteConfig.role}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <MagneticButton strength={5}>
                    <a
                      href="#projects"
                      className="cta-sheen btn-press group inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text hover:opacity-95 text-xs font-semibold whitespace-nowrap active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <span className="relative z-10">Explore Live Demos</span>
                      <ArrowDown className="relative z-10 w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                    </a>
                  </MagneticButton>
                  <MagneticButton strength={4}>
                    <Link
                      href={siteConfig.resumePath}
                      className="btn-press group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-elevated border border-line hover:border-line-strong text-ink text-xs font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <Download className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-y-0.5" />
                      <span>Resume</span>
                    </Link>
                  </MagneticButton>
                </div>
              </div>

              <div
                className={`w-[230px] lg:w-[245px] xl:w-[310px] min-w-0 space-y-5 ${
                  activeBeat === 1 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <p className="text-[13.5px] xl:text-[14.5px] text-ink-secondary leading-[1.6] tracking-[-0.005em]">
                  {siteConfig.pitch}
                </p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t border-line text-xs font-medium">
                  <GlassTooltip content="github.com/sirshivansh">
                    <a
                      href={siteConfig.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-ink hover:text-accent whitespace-nowrap"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  </GlassTooltip>
                  <GlassTooltip content="linkedin.com/in/shivanshconnection">
                    <a
                      href={siteConfig.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-ink hover:text-accent whitespace-nowrap"
                    >
                      <LinkedinIcon className="w-3.5 h-3.5" />
                      <span>LinkedIn</span>
                    </a>
                  </GlassTooltip>
                  <GlassTooltip content={siteConfig.email}>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="inline-flex items-center gap-1.5 text-ink hover:text-accent whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                  </GlassTooltip>
                </div>

                <p className="text-[11px] font-mono text-ink-muted flex items-center gap-1.5">
                  <ArrowDown className="w-3 h-3 animate-bounce" />
                  <span>Scroll to explore</span>
                </p>
              </div>
            </div>
          </div>

          {/* Beat 2: About */}
          {!reducedMotion && (
            <div
              ref={beat2Ref}
              style={{ opacity: 0, transform: 'translate3d(0, 28px, 0)' }}
              className={`absolute inset-x-0 top-16 bottom-0 z-20 flex items-center ${
                activeBeat === 2 ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="w-full max-w-[1440px] mx-auto px-8 xl:px-14 flex items-center justify-between gap-6">
                <div className="w-[260px] xl:w-[340px] space-y-4">
                  <p className="text-[13px] font-medium tracking-[-0.01em] text-accent">
                    {aboutContent.kicker}
                  </p>
                  <h2 className="font-semibold text-ink text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.06] tracking-[-0.035em] text-balance">
                    Engineering Focus
                  </h2>
                  <p className="text-[13px] xl:text-[14px] text-ink-secondary leading-[1.6]">
                    {aboutContent.paragraphs[0]}
                  </p>
                </div>

                <div className="w-[250px] xl:w-[320px] divide-y divide-line">
                  {aboutContent.pillars.map((pillar) => (
                    <div key={pillar.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                      <h3 className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
                        {pillar.title}
                      </h3>
                      <p className="text-[12px] text-ink-secondary leading-relaxed">
                        {pillar.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Beat 3: Key Proof */}
          {!reducedMotion && (
            <div
              ref={beat3Ref}
              style={{ opacity: 0, transform: 'translate3d(0, 28px, 0)' }}
              className={`absolute inset-x-0 top-16 bottom-0 z-20 flex items-center ${
                activeBeat === 3 ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="w-full max-w-[1440px] mx-auto px-8 xl:px-14 flex items-center justify-between gap-6">
                <div className="w-[250px] xl:w-[300px] space-y-10">
                  {heroProof.slice(0, 2).map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <div className="font-semibold text-3xl xl:text-5xl tracking-[-0.04em] text-ink tabular-nums">
                        {stat.value}
                      </div>
                      <div className="text-xs font-medium text-ink-muted">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="w-[250px] xl:w-[300px] space-y-10 text-right">
                  {heroProof.slice(2, 4).map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <div className="font-semibold text-3xl xl:text-5xl tracking-[-0.04em] text-ink tabular-nums">
                        {stat.value}
                      </div>
                      <div className="text-xs font-medium text-ink-muted">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover hover:underline"
                  >
                    <span>Jump to Selected Work</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {reducedMotion && (
          <section
            id="about"
            className="max-w-5xl mx-auto px-8 py-20 border-t border-line grid grid-cols-12 gap-10"
          >
            <div className="col-span-5 space-y-4">
              <p className="text-[13px] font-medium text-accent">
                {aboutContent.kicker}
              </p>
              <h2 className="font-semibold text-3xl tracking-[-0.03em] text-ink text-balance">
                Engineering Focus
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {aboutContent.paragraphs[0]}
              </p>
            </div>
            <div className="col-span-7 divide-y divide-line">
              {aboutContent.pillars.map((pillar) => (
                <div key={pillar.id} className="py-4 first:pt-0 last:pb-0 space-y-1">
                  <h3 className="text-sm font-semibold text-ink">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════
          MOBILE & TABLET (< 1024px): Sticky Full-Sequence Photo Stage
          Pins cleanly until all 152 portrait frames finish scrolling!
         ══════════════════════════════════════════════════════════════ */}
      <div className="lg:hidden bg-canvas">
        <div
          ref={mobileStageRef}
          className={`relative w-full ${reducedMotion ? 'h-auto' : 'h-[260svh]'}`}
        >
          <section
            className={`${
              reducedMotion
                ? 'relative min-h-[100svh]'
                : 'sticky top-0 h-[100svh] min-h-[560px]'
            } w-full overflow-hidden flex flex-col justify-between bg-canvas`}
          >
            {/* Background lighting & dot-grid */}
            <div
              className="pointer-events-none absolute inset-0 z-0 hidden dark:block portrait-spotlight-dark"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
              <SettlingGridCanvas />
            </div>

            {/* Top Header Band — crisp above the portrait window */}
            <div className="relative z-20 shrink-0 pt-[4.25rem] px-5 sm:px-8 pb-2 text-center space-y-1">
              <p className="inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-accent">
                <LiveBadge tone="accent" />
                <span>{siteConfig.status}</span>
              </p>
              <h1 className="font-semibold text-ink text-[clamp(1.95rem,8vw,3rem)] leading-[1.03] tracking-[-0.04em] text-balance">
                Shivansh Mishra.
              </h1>
              <p className="text-xs sm:text-sm font-medium text-ink-secondary">
                {siteConfig.role}
              </p>
            </div>

            {/* Dedicated Middle Portrait Window — pure transparent studio cutout, zero GPU mask/filter cost! */}
            <div className="pointer-events-none relative z-10 flex-1 min-h-[240px] w-full overflow-hidden my-1">
              <img
                src={frameZeroUrl}
                alt={siteConfig.name}
                className="w-full h-full object-cover object-top select-none"
                draggable={false}
                style={{ opacity: reducedMotion || !canvasPainted ? 1 : 0 }}
              />
              {!reducedMotion && (
                <canvas
                  ref={mobileCanvasRef}
                  className="absolute inset-0 w-full h-full"
                  style={{ opacity: canvasPainted ? 1 : 0 }}
                  aria-hidden="true"
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 portrait-bottom-fade-light dark:hidden" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 hidden dark:block portrait-bottom-fade-dark" />
            </div>

            {/* Bottom Interactive Band — below the portrait, swaps CTAs -> Key Proof as sequence finishes */}
            <div className="relative z-20 shrink-0 px-5 sm:px-8 pt-2 pb-5">
              <div className="relative max-w-md mx-auto min-h-[172px] flex items-end justify-center">
                {/* Mobile Beat 1: Pitch + CTAs + Socials */}
                <div
                  ref={mobileBeat1Ref}
                  className="w-full space-y-3.5 text-center transition-none"
                >
                  <p className="text-[13px] sm:text-sm text-ink-secondary leading-relaxed">
                    {siteConfig.pitch}
                  </p>

                  <div className="flex items-center justify-center gap-2.5">
                    <a
                      href="#projects"
                      className="cta-sheen btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-btn-bg text-btn-text text-xs font-semibold whitespace-nowrap active:scale-[0.98]"
                    >
                      <span className="relative z-10">Explore Demos</span>
                      <ArrowDown className="relative z-10 w-3.5 h-3.5" />
                    </a>
                    <Link
                      href={siteConfig.resumePath}
                      className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-surface/90 backdrop-blur-md border border-line text-ink text-xs font-medium whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </Link>
                  </div>

                  <div className="flex items-center justify-center gap-5 text-xs font-medium">
                    <a
                      href={siteConfig.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink hover:text-accent"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href={siteConfig.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink hover:text-accent"
                    >
                      <LinkedinIcon className="w-3.5 h-3.5" />
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="inline-flex items-center gap-1 text-ink hover:text-accent"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                  </div>
                </div>

                {/* Mobile Beat 2: Proof Stats revealed near end of frame sequence */}
                {!reducedMotion && (
                  <div
                    ref={mobileBeat2Ref}
                    style={{ opacity: 0, transform: 'translate3d(0, 18px, 0)', pointerEvents: 'none' }}
                    className="absolute inset-x-0 bottom-0 w-full rounded-2xl bg-surface/90 backdrop-blur-xl border border-line p-4 shadow-lg space-y-3"
                  >
                    <div className="grid grid-cols-2 gap-3 text-left">
                      {heroProof.map((stat) => (
                        <div key={stat.label} className="space-y-0.5">
                          <div className="font-semibold text-lg tracking-[-0.03em] text-ink tabular-nums">
                            {stat.value}
                          </div>
                          <div className="text-[11px] text-ink-muted">
                            {stat.label}
                          </div>
                        </div>
                      ))}
                    </div>
                    <a
                      href="#projects"
                      className="w-full inline-flex items-center justify-center gap-1.5 pt-2.5 border-t border-line text-xs font-semibold text-accent"
                    >
                      <span>Continue to Selected Work</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {/* Subtle sequence progress hairline */}
              {!reducedMotion && (
                <div className="max-w-[200px] mx-auto mt-3.5 space-y-1.5 text-center">
                  <div className="h-[2px] w-full rounded-full bg-line overflow-hidden">
                    <div
                      ref={mobileProgressBarRef}
                      style={{ transform: 'scaleX(0)' }}
                      className="h-full w-full origin-left bg-accent will-change-transform"
                    />
                  </div>
                  <p
                    ref={mobileHintRef}
                    className="text-[10px] font-mono text-ink-muted inline-flex items-center gap-1"
                  >
                    <ArrowDown className="w-2.5 h-2.5 animate-bounce" />
                    <span>Scroll through intro</span>
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Smart, Clean Mobile About Section right after the sequence finishes */}
        <section
          id="about-mobile"
          className="max-w-3xl mx-auto px-5 sm:px-8 py-14 border-t border-line space-y-8"
        >
          <div className="space-y-3">
            <p className="text-xs font-medium text-accent">
              {aboutContent.kicker}
            </p>
            <h2 className="font-semibold text-ink text-2xl sm:text-3xl leading-[1.08] tracking-[-0.035em] text-balance">
              Engineering Focus
            </h2>
            {aboutContent.paragraphs.map((p) => (
              <p key={p} className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3">
            {aboutContent.pillars.map((pillar, idx) => (
              <div
                key={pillar.id}
                className="rounded-2xl bg-surface border border-line p-4 space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-accent font-semibold">
                    0{idx + 1}
                  </span>
                  <h3 className="text-sm font-semibold text-ink">
                    {pillar.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
