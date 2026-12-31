'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, Check, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/icons';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { aboutContent, heroProof, siteConfig } from '@/lib/data';
import { TOTAL_FRAMES, getFrameUrl } from '@/lib/frame-manifest';
import { useFramePreloader } from '@/hooks/useFramePreloader';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GlassTooltip } from '@/components/glass-tooltip';
import { MagneticButton } from '@/components/magnetic-button';
import { SettlingGridCanvas } from '@/components/settling-grid-canvas';
import { MorphRoleTicker, ScrambleEyebrow } from '@/components/hero-kinetic-bits';

function drawPortraitFrame(canvas: HTMLCanvasElement, img: HTMLImageElement): boolean {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx || !img.complete || img.naturalWidth === 0) return false;

  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  // Critical clear in full physical pixel space so transparent RGBA frames never ghost or trail
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const imgRatio = imgW / imgH;
  const boxRatio = rect.width / rect.height;

  // Contain-fit anchored to bottom center so head, hair, glasses, and shoulders are never cropped
  let renderW: number;
  let renderH: number;
  if (imgRatio > boxRatio) {
    renderW = rect.width;
    renderH = renderW / imgRatio;
  } else {
    renderH = rect.height;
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

const HEADLINE_LINES = [
  { text: 'I build systems', accent: false },
  { text: 'that think, scale', accent: false },
  { text: '& perform.', accent: true },
];

export function HeroAboutStage() {
  const reducedMotion = useReducedMotion();
  const { firstFrameReady, getBestFrame } = useFramePreloader(!reducedMotion);

  const homeRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mobileHeroRef = useRef<HTMLElement | null>(null);
  const desktopCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mobileCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);

  const beat1LeftRef = useRef<HTMLDivElement | null>(null);
  const beat1RightRef = useRef<HTMLDivElement | null>(null);
  const beat2LeftRef = useRef<HTMLDivElement | null>(null);
  const beat2RightRef = useRef<HTMLDivElement | null>(null);
  const beat3LeftRef = useRef<HTMLDivElement | null>(null);
  const beat3RightRef = useRef<HTMLDivElement | null>(null);

  const currentProgressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const lastDesktopFrameRef = useRef<HTMLImageElement | null>(null);
  const lastMobileFrameRef = useRef<HTMLImageElement | null>(null);
  const lastDesktopSizeRef = useRef('');
  const lastMobileSizeRef = useRef('');
  const pointerNormRef = useRef({ tx: 0, ty: 0, x: 0, y: 0 });

  const [activeBeat, setActiveBeat] = useState<1 | 2 | 3>(1);
  const [canvasPainted, setCanvasPainted] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const loopsActive = isHeroInView && isPageVisible && !reducedMotion;

  const { scrollYProgress: desktopScrollProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  const { scrollYProgress: mobileScrollProgress } = useScroll({
    target: mobileHeroRef,
    offset: ['start start', 'end start'],
  });

  useEffect(() => {
    const syncVisibility = () => setIsPageVisible(!document.hidden);
    syncVisibility();

    const io = new IntersectionObserver(
      (entries) => setIsHeroInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0 }
    );
    if (homeRef.current) io.observe(homeRef.current);

    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let lastBeat: 1 | 2 | 3 = 1;
    let hasPaintedOnce = false;

    const markPainted = () => {
      if (!hasPaintedOnce) {
        hasPaintedOnce = true;
        setCanvasPainted(true);
      }
    };

    const unsubDesktop = desktopScrollProgress.on('change', (latest) => {
      targetProgressRef.current = clamp(latest, 0, 1);
    });

    const unsubMobile = mobileScrollProgress.on('change', (latest) => {
      if (window.innerWidth < 1024) {
        const mobileP = clamp(latest, 0, 1);
        const frameIdx = Math.round(mobileP * (TOTAL_FRAMES - 1));
        const img = getBestFrame(frameIdx);
        const canvas = mobileCanvasRef.current;
        if (canvas && img) {
          const sizeKey = `${canvas.clientWidth}x${canvas.clientHeight}`;
          if (img !== lastMobileFrameRef.current || sizeKey !== lastMobileSizeRef.current) {
            if (drawPortraitFrame(canvas, img)) {
              lastMobileFrameRef.current = img;
              lastMobileSizeRef.current = sizeKey;
              markPainted();
            }
          }
        }
      }
    });

    const onPointerMove = (e: MouseEvent) => {
      if (window.innerWidth < 1024) return;
      pointerNormRef.current.tx = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1);
      pointerNormRef.current.ty = clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1);
    };

    const onPointerLeave = () => {
      pointerNormRef.current.tx = 0;
      pointerNormRef.current.ty = 0;
    };

    const handleResize = () => {
      lastDesktopSizeRef.current = '';
      lastMobileSizeRef.current = '';
      if (window.innerWidth >= 1024) {
        targetProgressRef.current = clamp(desktopScrollProgress.get(), 0, 1);
      }
    };

    const applyWing = (
      el: HTMLDivElement | null,
      opacity: number,
      y: number
    ) => {
      if (!el) return;
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };

    const tick = () => {
      const target = targetProgressRef.current;
      const prev = currentProgressRef.current;
      const diff = target - prev;
      const p = Math.abs(diff) > 0.0004 ? prev + diff * 0.16 : target;
      currentProgressRef.current = p;

      const scrollYield = 1 - smoothstep(0.02, 0.22, p);
      const ptr = pointerNormRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.08;
      ptr.y += (ptr.ty - ptr.y) * 0.08;

      if (portraitWrapRef.current && window.innerWidth >= 1024) {
        const shiftX = ptr.x * 5 * scrollYield;
        const shiftY = ptr.y * 5 * scrollYield;
        const exitPull = smoothstep(0.84, 1.0, p);
        const scale = 1 + smoothstep(0.04, 0.36, p) * 0.02 - exitPull * 0.07;
        portraitWrapRef.current.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${(shiftY + exitPull * 32).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        portraitWrapRef.current.style.opacity = (1 - exitPull * 0.65).toFixed(3);
      }

      // 120-frame transparent RGBA vertical portrait playback (frame_0001..0120.webp)
      if (window.innerWidth >= 1024) {
        const frameIdx = Math.round(p * (TOTAL_FRAMES - 1));
        const img = getBestFrame(frameIdx);
        const canvas = desktopCanvasRef.current;
        if (canvas && img) {
          const sizeKey = `${canvas.clientWidth}x${canvas.clientHeight}`;
          if (img !== lastDesktopFrameRef.current || sizeKey !== lastDesktopSizeRef.current) {
            if (drawPortraitFrame(canvas, img)) {
              lastDesktopFrameRef.current = img;
              lastDesktopSizeRef.current = sizeKey;
              markPainted();
            }
          }
        }
      }

      // Beat 1: Hero
      const b1 = 1 - smoothstep(0.16, 0.31, p);
      const y1 = -p * 36 - smoothstep(0.16, 0.32, p) * 18;
      applyWing(beat1LeftRef.current, b1, y1);
      applyWing(beat1RightRef.current, b1, y1);

      // Beat 2: About
      const b2In = smoothstep(0.28, 0.42, p);
      const b2Out = 1 - smoothstep(0.60, 0.72, p);
      const b2 = b2In * b2Out;
      const y2 = (1 - b2In) * 28 - (1 - b2Out) * 24;
      applyWing(beat2LeftRef.current, b2, y2);
      applyWing(beat2RightRef.current, b2, y2);

      // Beat 3: Key Proof
      const b3In = smoothstep(0.66, 0.78, p);
      const b3Out = 1 - smoothstep(0.88, 0.99, p);
      const b3 = b3In * b3Out;
      const y3 = (1 - b3In) * 28 - (1 - b3Out) * 24;
      applyWing(beat3LeftRef.current, b3, y3);
      applyWing(beat3RightRef.current, b3, y3);

      const nextBeat: 1 | 2 | 3 = p < 0.30 ? 1 : p < 0.68 ? 2 : 3;
      if (nextBeat !== lastBeat) {
        lastBeat = nextBeat;
        setActiveBeat(nextBeat);
      }

      if (loopsActive) {
        rafId = requestAnimationFrame(tick);
      }
    };

    targetProgressRef.current = clamp(desktopScrollProgress.get(), 0, 1);
    currentProgressRef.current = targetProgressRef.current;

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    if (loopsActive) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      unsubDesktop();
      unsubMobile();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [reducedMotion, loopsActive, desktopScrollProgress, mobileScrollProgress, getBestFrame]);

  useEffect(() => {
    if (!firstFrameReady || reducedMotion) return;
    const f0 = getBestFrame(0);
    if (!f0) return;

    let painted = false;
    if (desktopCanvasRef.current && window.innerWidth >= 1024) {
      if (drawPortraitFrame(desktopCanvasRef.current, f0)) {
        lastDesktopFrameRef.current = f0;
        lastDesktopSizeRef.current = `${desktopCanvasRef.current.clientWidth}x${desktopCanvasRef.current.clientHeight}`;
        painted = true;
      }
    }
    if (mobileCanvasRef.current && window.innerWidth < 1024) {
      if (drawPortraitFrame(mobileCanvasRef.current, f0)) {
        lastMobileFrameRef.current = f0;
        lastMobileSizeRef.current = `${mobileCanvasRef.current.clientWidth}x${mobileCanvasRef.current.clientHeight}`;
        painted = true;
      }
    }
    if (painted) setCanvasPainted(true);
  }, [firstFrameReady, reducedMotion, getBestFrame]);

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText(siteConfig.email).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  }, []);

  const frameZeroUrl = getFrameUrl(0);

  return (
    <div id="home" ref={homeRef} className="relative w-full bg-canvas">
      {/* Desktop: Clean 3-column sticky scrollytelling (text | crisp portrait frame | text) */}
      <div
        ref={stageRef}
        className={`hidden lg:block relative w-full ${
          reducedMotion ? 'h-auto' : 'h-[255svh]'
        }`}
      >
        {!reducedMotion && (
          <div
            id="about"
            className="pointer-events-none absolute top-[88svh] left-0 h-px w-px"
            aria-hidden="true"
          />
        )}

        <div
          className={`${
            reducedMotion
              ? 'relative h-[100svh] min-h-[640px]'
              : 'sticky top-0 h-[100svh] min-h-[620px] overflow-hidden'
          } w-full bg-canvas`}
        >
          {/* Subtle Ambient Glow */}
          <div
            className="pointer-events-none absolute inset-0 z-0 hidden dark:block portrait-spotlight-dark"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 z-0 dark:hidden"
            style={{
              background:
                'radial-gradient(ellipse 52% 58% at 50% 46%, rgba(37, 99, 235, 0.05) 0%, rgba(124, 58, 237, 0.025) 44%, transparent 74%)',
            }}
            aria-hidden="true"
          />

          {/* Interactive Magnetic Dot-Field Canvas */}
          <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
            <SettlingGridCanvas />
          </div>

          {/* Dedicated 3-Column Editorial Stage — zero overlap, seamless floating cutout */}
          <div className="relative z-10 h-full pt-16 max-w-[1440px] mx-auto px-10 xl:px-14 grid grid-cols-[1fr_minmax(320px,420px)_1fr] xl:grid-cols-[1fr_minmax(360px,460px)_1fr] items-center gap-6 xl:gap-10">
            {/* LEFT WING STACK (Beats 1, 2, 3) */}
            <div className="relative h-full flex items-center">
              {/* Beat 1 Left */}
              <div
                ref={beat1LeftRef}
                className={`w-full space-y-5 will-change-transform ${
                  activeBeat === 1 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="space-y-3">
                  <ScrambleEyebrow />
                  <h1 className="font-display font-semibold text-ink text-[clamp(2.2rem,3.15vw,3.25rem)] leading-[1.01] tracking-[-0.04em] text-balance">
                    {HEADLINE_LINES.map((line, i) => (
                      <span key={line.text} className="block overflow-hidden pb-[0.06em]">
                        <motion.span
                          initial={
                            reducedMotion
                              ? false
                              : { y: '105%', opacity: 0, filter: 'blur(8px)' }
                          }
                          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
                          transition={{
                            duration: 0.58,
                            delay: 0.36 + i * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={`inline-block will-change-transform ${
                            line.accent ? 'accent-gradient-text' : ''
                          }`}
                        >
                          {line.text}
                        </motion.span>
                      </span>
                    ))}
                  </h1>
                  <MorphRoleTicker />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <MagneticButton strength={6}>
                    <a
                      href="#projects"
                      data-cursor="EXPLORE ↗"
                      className="cta-border-beam cta-sheen btn-press group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text text-xs font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <span className="relative z-10">Explore My Work</span>
                      <ArrowDownRight className="relative z-10 w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                    </a>
                  </MagneticButton>
                  <MagneticButton strength={5}>
                    <Link
                      href={siteConfig.resumePath}
                      className="btn-press group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-surface/85 backdrop-blur-md border border-line hover:border-accent/60 text-ink text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <span>View Resume</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </MagneticButton>
                </div>
              </div>

              {/* Beat 2 Left */}
              {!reducedMotion && (
                <div
                  ref={beat2LeftRef}
                  style={{ opacity: 0, transform: 'translate3d(0, 28px, 0)' }}
                  className={`absolute inset-x-0 space-y-4 will-change-transform ${
                    activeBeat === 2 ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  <p className="text-[13px] font-medium tracking-[-0.01em] text-accent">
                    {aboutContent.kicker}
                  </p>
                  <h2 className="font-semibold text-ink text-[clamp(1.8rem,2.7vw,2.55rem)] leading-[1.06] tracking-[-0.035em] text-balance">
                    Systems thinking meets execution.
                  </h2>
                  <p className="text-[13px] xl:text-[14px] text-ink-secondary leading-[1.65]">
                    {aboutContent.paragraphs[0]}
                  </p>
                </div>
              )}

              {/* Beat 3 Left */}
              {!reducedMotion && (
                <div
                  ref={beat3LeftRef}
                  style={{ opacity: 0, transform: 'translate3d(0, 28px, 0)' }}
                  className={`absolute inset-x-0 space-y-10 will-change-transform ${
                    activeBeat === 3 ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  {heroProof.slice(0, 2).map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <div className="font-display font-semibold text-3xl xl:text-5xl tracking-[-0.04em] text-ink tabular-nums">
                        {stat.value}
                      </div>
                      <div className="text-xs font-medium text-ink-muted">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* CENTER — Seamless Floating 120-Frame Transparent RGBA Portrait (720x1280) */}
            <div className="relative flex items-end justify-center h-full">
              {/* Soft ambient cyan/violet depth aura strictly behind the cutout */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-8 top-16 rounded-full blur-3xl opacity-35 dark:opacity-55"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.18) 0%, rgba(139, 92, 246, 0.12) 48%, transparent 74%)',
                }}
              />

              <div
                ref={portraitWrapRef}
                className="relative h-[min(86svh,800px)] aspect-[9/16] max-w-full will-change-transform"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 84%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 84%, transparent 100%)',
                }}
              >
                <img
                  src={frameZeroUrl}
                  alt={siteConfig.name}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-contain object-bottom select-none"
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
            </div>

            {/* RIGHT WING STACK (Beats 1, 2, 3) */}
            <div className="relative h-full flex items-center">
              {/* Beat 1 Right */}
              <div
                ref={beat1RightRef}
                className={`w-full space-y-5 will-change-transform ${
                  activeBeat === 1 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <p className="text-[13.5px] xl:text-[14.5px] text-ink-secondary leading-[1.68]">
                  Shivansh Mishra — Computer Engineering &apos;27. Engineering dependable backend systems, autonomous AI workflows, and production software.
                </p>

                <div className="relative flex items-center gap-2.5 pt-4 border-t border-line">
                  <MagneticButton strength={4}>
                    <GlassTooltip content="github.com/sirshivansh">
                      <a
                        href={siteConfig.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub"
                        data-cursor="OPEN ↗"
                        className="w-9 h-9 rounded-full border border-line bg-surface/75 backdrop-blur-md flex items-center justify-center text-ink-secondary hover:text-accent hover:border-accent/50 transition-colors"
                      >
                        <GithubIcon className="w-4 h-4" />
                      </a>
                    </GlassTooltip>
                  </MagneticButton>
                  <MagneticButton strength={4}>
                    <GlassTooltip content="linkedin.com/in/shivanshconnection">
                      <a
                        href={siteConfig.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                        data-cursor="OPEN ↗"
                        className="w-9 h-9 rounded-full border border-line bg-surface/75 backdrop-blur-md flex items-center justify-center text-ink-secondary hover:text-accent hover:border-accent/50 transition-colors"
                      >
                        <LinkedinIcon className="w-4 h-4" />
                      </a>
                    </GlassTooltip>
                  </MagneticButton>
                  <MagneticButton strength={4}>
                    <GlassTooltip content={`Copy ${siteConfig.email}`}>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        data-cursor="COPY"
                        className="w-9 h-9 rounded-full border border-line bg-surface/75 backdrop-blur-md flex items-center justify-center text-ink-secondary hover:text-accent hover:border-accent/50 transition-colors cursor-pointer"
                      >
                        {copiedEmail ? (
                          <Check className="w-4 h-4 text-live" />
                        ) : (
                          <Mail className="w-4 h-4" />
                        )}
                      </button>
                    </GlassTooltip>
                  </MagneticButton>

                  <AnimatePresence>
                    {copiedEmail && (
                      <motion.span
                        initial={{ opacity: 0, x: -6, scale: 0.94 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -4, scale: 0.94 }}
                        transition={{ duration: 0.18 }}
                        className="ml-1 px-2.5 py-1 rounded-full bg-elevated border border-live/40 font-mono text-[10px] tracking-[0.06em] uppercase text-live"
                      >
                        Copied
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Beat 2 Right */}
              {!reducedMotion && (
                <div
                  ref={beat2RightRef}
                  style={{ opacity: 0, transform: 'translate3d(0, 28px, 0)' }}
                  className={`absolute inset-x-0 divide-y divide-line will-change-transform ${
                    activeBeat === 2 ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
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
              )}

              {/* Beat 3 Right */}
              {!reducedMotion && (
                <div
                  ref={beat3RightRef}
                  style={{ opacity: 0, transform: 'translate3d(0, 28px, 0)' }}
                  className={`absolute inset-x-0 space-y-10 text-right will-change-transform ${
                    activeBeat === 3 ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  {heroProof.slice(2, 4).map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <div className="font-display font-semibold text-3xl xl:text-5xl tracking-[-0.04em] text-ink tabular-nums">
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
              )}
            </div>
          </div>
        </div>

        {/* Reduced-motion desktop About section fallback */}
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
                Systems thinking meets execution.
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

      {/* Mobile & Tablet (< 1024px): Clean gallery portrait frame, zero artifacts */}
      <div className="lg:hidden bg-canvas">
        <section
          ref={mobileHeroRef}
          className="relative max-w-2xl mx-auto px-5 sm:px-8 pt-24 pb-16 flex flex-col gap-6 overflow-hidden text-center"
        >
          <div className="relative z-10 space-y-3">
            <div className="flex justify-center">
              <ScrambleEyebrow />
            </div>
            <h1 className="font-display font-semibold text-ink text-[clamp(2.2rem,8.5vw,3.3rem)] leading-[1.02] tracking-[-0.04em] text-balance">
              I build systems that think, scale{' '}
              <span className="accent-gradient-text">&amp; perform.</span>
            </h1>
            <div className="flex justify-center">
              <MorphRoleTicker />
            </div>
          </div>

          <div
            className="relative z-10 mx-auto w-full max-w-[300px] sm:max-w-[340px] aspect-[9/16] shrink-0"
            style={{
              maskImage: 'linear-gradient(to bottom, black 84%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 84%, transparent 100%)',
            }}
          >
            <img
              src={frameZeroUrl}
              alt={siteConfig.name}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-contain object-bottom select-none"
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
          </div>

          <p className="relative z-10 text-sm text-ink-secondary leading-relaxed max-w-[46ch] mx-auto">
            Shivansh Mishra — Computer Engineering &apos;27. Engineering dependable backend systems, autonomous AI workflows, and production software.
          </p>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#projects"
              className="cta-border-beam cta-sheen btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text text-xs sm:text-sm font-semibold whitespace-nowrap"
            >
              <span className="relative z-10">Explore My Work</span>
              <ArrowDownRight className="relative z-10 w-4 h-4" />
            </a>
            <Link
              href={siteConfig.resumePath}
              className="btn-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-surface border border-line text-ink text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              <span>View Resume</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="relative z-10 flex items-center justify-center gap-2.5">
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="w-9 h-9 rounded-full border border-line bg-surface flex items-center justify-center text-ink-secondary hover:text-accent"
            >
              <GithubIcon className="w-4 h-4" />
            </a>
            <a
              href={siteConfig.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-9 h-9 rounded-full border border-line bg-surface flex items-center justify-center text-ink-secondary hover:text-accent"
            >
              <LinkedinIcon className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="w-9 h-9 rounded-full border border-line bg-surface flex items-center justify-center text-ink-secondary hover:text-accent"
            >
              {copiedEmail ? (
                <Check className="w-4 h-4 text-live" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
            </button>
          </div>
        </section>

        <section
          id="about-mobile"
          className="max-w-2xl mx-auto px-5 sm:px-8 py-14 border-t border-line space-y-6"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-left">
            {heroProof.map((stat) => (
              <div key={stat.label} className="space-y-0.5">
                <div className="font-semibold text-xl sm:text-2xl tracking-[-0.03em] text-ink tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs text-ink-muted">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-6 border-t border-line">
            <p className="text-xs font-medium text-accent">
              {aboutContent.kicker}
            </p>
            <h2 className="font-semibold text-ink text-3xl leading-[1.08] tracking-[-0.035em] text-balance">
              Systems thinking meets execution.
            </h2>
            {aboutContent.paragraphs.map((p) => (
              <p key={p} className="text-[15px] text-ink-secondary leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          <div className="divide-y divide-line">
            {aboutContent.pillars.map((pillar) => (
              <div key={pillar.id} className="py-4 space-y-1">
                <h3 className="text-sm font-semibold text-ink">
                  {pillar.title}
                </h3>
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
