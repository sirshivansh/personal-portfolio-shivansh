'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Download, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/icons';
import { aboutContent, heroProof, siteConfig } from '@/lib/data';
import { TOTAL_FRAMES, getFrameUrl } from '@/lib/frame-manifest';
import { useFramePreloader } from '@/hooks/useFramePreloader';
import { useReducedMotion } from '@/hooks/useReducedMotion';

function drawAdaptiveFrame(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  fitMode: 'fill-height' | 'contain-bottom'
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, rect.width, rect.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const imgRatio = imgW / imgH;

  let renderW: number;
  let renderH: number;

  if (fitMode === 'fill-height') {
    // Always fill the full available viewport height between navbar & bottom
    // so there is ZERO empty vertical gap on 1080p, 1440p, laptops, or ultrawides.
    renderH = rect.height;
    renderW = renderH * imgRatio;
  } else {
    const boxRatio = rect.width / rect.height;
    if (imgRatio > boxRatio) {
      renderW = rect.width;
      renderH = renderW / imgRatio;
    } else {
      renderH = rect.height;
      renderW = renderH * imgRatio;
    }
  }

  const offsetX = (rect.width - renderW) / 2;
  const offsetY = rect.height - renderH;
  ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
  ctx.restore();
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
  const desktopCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mobileCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const beat1Ref = useRef<HTMLDivElement | null>(null);
  const beat2Ref = useRef<HTMLDivElement | null>(null);
  const beat3Ref = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const currentProgressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const [activeBeat, setActiveBeat] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let lastBeat: 1 | 2 | 3 = 1;

    const handleScroll = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      targetProgressRef.current = clamp(-rect.top / scrollable, 0, 1);
    };

    const tick = () => {
      const target = targetProgressRef.current;
      const prev = currentProgressRef.current;
      const diff = target - prev;
      const p = Math.abs(diff) > 0.0005 ? prev + diff * 0.14 : target;
      currentProgressRef.current = p;

      const frameIdx = Math.round(p * (TOTAL_FRAMES - 1));
      const img = getBestFrame(frameIdx);
      if (desktopCanvasRef.current && img) {
        drawAdaptiveFrame(desktopCanvasRef.current, img, 'fill-height');
      }
      if (mobileCanvasRef.current && img) {
        drawAdaptiveFrame(mobileCanvasRef.current, img, 'contain-bottom');
      }

      const b1 = 1 - smoothstep(0.18, 0.34, p);
      if (beat1Ref.current) {
        beat1Ref.current.style.opacity = b1.toFixed(3);
        beat1Ref.current.style.transform = `translate3d(0, ${(-smoothstep(0.18, 0.36, p) * 20).toFixed(1)}px, 0)`;
      }

      const b2In = smoothstep(0.30, 0.44, p);
      const b2Out = 1 - smoothstep(0.60, 0.72, p);
      const b2 = b2In * b2Out;
      if (beat2Ref.current) {
        beat2Ref.current.style.opacity = b2.toFixed(3);
        const y2 = (1 - b2In) * 24 - (1 - b2Out) * 20;
        beat2Ref.current.style.transform = `translate3d(0, ${y2.toFixed(1)}px, 0)`;
      }

      const b3 = smoothstep(0.68, 0.82, p);
      if (beat3Ref.current) {
        beat3Ref.current.style.opacity = b3.toFixed(3);
        beat3Ref.current.style.transform = `translate3d(0, ${((1 - b3) * 24).toFixed(1)}px, 0)`;
      }

      const nextBeat: 1 | 2 | 3 = p < 0.32 ? 1 : p < 0.68 ? 2 : 3;
      if (nextBeat !== lastBeat) {
        lastBeat = nextBeat;
        setActiveBeat(nextBeat);
      }

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [reducedMotion, getBestFrame]);

  useEffect(() => {
    if (!firstFrameReady || reducedMotion) return;
    const f0 = getBestFrame(0);
    if (!f0) return;
    if (desktopCanvasRef.current) drawAdaptiveFrame(desktopCanvasRef.current, f0, 'fill-height');
    if (mobileCanvasRef.current) drawAdaptiveFrame(mobileCanvasRef.current, f0, 'contain-bottom');
  }, [firstFrameReady, reducedMotion, getBestFrame]);

  const frameZeroUrl = getFrameUrl(0);

  return (
    <div id="home" className="relative w-full bg-white dark:bg-black">
      {/* Desktop: Adaptive full-height Apple keynote scroll stage */}
      <div
        ref={stageRef}
        className={`hidden lg:block relative w-full ${
          reducedMotion ? 'h-auto' : 'h-[300svh]'
        }`}
      >
        {!reducedMotion && (
          <div
            id="about"
            className="pointer-events-none absolute top-[108svh] left-0 h-px w-px"
            aria-hidden="true"
          />
        )}

        <div
          className={`${
            reducedMotion
              ? 'relative h-[100svh] min-h-[640px]'
              : 'sticky top-0 h-[100svh] min-h-[600px] overflow-hidden'
          } w-full bg-white dark:bg-black`}
        >
          {/* Full-Height Adaptive Portrait Layer — ZERO top gap on any monitor */}
          <div
            className="pointer-events-none absolute inset-x-0 top-16 bottom-0 z-10 flex items-end justify-center overflow-hidden"
            aria-hidden="true"
          >
            {/* Exact 16:9 height-matched box so dissolve mask hugs the ACTUAL image borders */}
            <div className="relative h-full aspect-[16/9] max-w-none shrink-0 overflow-hidden">
              <img
                src={frameZeroUrl}
                alt=""
                className="w-full h-full object-cover object-bottom brightness-[1.06] contrast-[1.04] dark:brightness-[0.98] dark:contrast-[1.08]"
                style={{ opacity: reducedMotion || !firstFrameReady ? 1 : 0 }}
              />
              {!reducedMotion && (
                <canvas
                  ref={desktopCanvasRef}
                  className="absolute inset-0 w-full h-full brightness-[1.06] contrast-[1.04] dark:brightness-[0.98] dark:contrast-[1.08]"
                />
              )}

              <div className="pointer-events-none absolute inset-0 portrait-dissolve-light dark:hidden" />
              <div className="pointer-events-none absolute inset-0 hidden dark:block portrait-dissolve-dark" />
            </div>
          </div>

          {/* Beat 1: Hero */}
          <div
            ref={beat1Ref}
            className={`absolute inset-x-0 top-16 bottom-0 z-20 flex items-center ${
              activeBeat === 1 ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="w-full max-w-[1440px] mx-auto px-8 xl:px-14 flex items-center justify-between gap-6">
              <div className="w-[260px] xl:w-[340px] space-y-5">
                <p className="text-[13px] font-medium tracking-[-0.01em] text-[#0071E3] dark:text-[#2997FF]">
                  {siteConfig.status}
                </p>

                <h1 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] text-[clamp(2.4rem,4vw,4rem)] leading-[1.02] tracking-[-0.04em] text-balance">
                  Shivansh Mishra.
                </h1>

                <p className="text-sm xl:text-[15px] font-medium text-[#6E6E73] dark:text-[#98989D] leading-snug tracking-[-0.01em]">
                  {siteConfig.role}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1D1D1F] dark:bg-[#F5F5F7] hover:bg-black dark:hover:bg-white text-white dark:text-[#1D1D1F] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Explore Live Demos</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </a>
                  <Link
                    href={siteConfig.resumePath}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C1E] hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Resume</span>
                  </Link>
                </div>
              </div>

              <div className="w-[240px] xl:w-[310px] space-y-5">
                <p className="text-[13.5px] xl:text-[14.5px] text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80 leading-[1.6] tracking-[-0.005em]">
                  {siteConfig.pitch}
                </p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t border-black/[0.08] dark:border-white/[0.12] text-xs font-medium">
                  <a
                    href={siteConfig.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors whitespace-nowrap"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href={siteConfig.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors whitespace-nowrap"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex items-center gap-1.5 text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </a>
                </div>

                <p className="text-[11px] font-mono text-[#6E6E73] dark:text-[#98989D] flex items-center gap-1.5">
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
              style={{ opacity: 0, transform: 'translate3d(0, 24px, 0)' }}
              className={`absolute inset-x-0 top-16 bottom-0 z-20 flex items-center ${
                activeBeat === 2 ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="w-full max-w-[1440px] mx-auto px-8 xl:px-14 flex items-center justify-between gap-6">
                <div className="w-[260px] xl:w-[340px] space-y-4">
                  <p className="text-[13px] font-medium tracking-[-0.01em] text-[#0071E3] dark:text-[#2997FF]">
                    {aboutContent.kicker}
                  </p>
                  <h2 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.06] tracking-[-0.035em] text-balance">
                    Systems thinking meets execution.
                  </h2>
                  <p className="text-[13px] xl:text-[14px] text-[#6E6E73] dark:text-[#98989D] leading-[1.6]">
                    {aboutContent.paragraphs[0]}
                  </p>
                </div>

                <div className="w-[250px] xl:w-[320px] divide-y divide-black/[0.08] dark:divide-white/[0.12]">
                  {aboutContent.pillars.map((pillar) => (
                    <div key={pillar.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                      <h3 className="text-[13.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {pillar.title}
                      </h3>
                      <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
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
              style={{ opacity: 0, transform: 'translate3d(0, 24px, 0)' }}
              className={`absolute inset-x-0 top-16 bottom-0 z-20 flex items-center ${
                activeBeat === 3 ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="w-full max-w-[1440px] mx-auto px-8 xl:px-14 flex items-center justify-between gap-6">
                <div className="w-[250px] xl:w-[300px] space-y-10">
                  {heroProof.slice(0, 2).map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <div className="font-semibold text-3xl xl:text-5xl tracking-[-0.04em] text-[#1D1D1F] dark:text-white tabular-nums">
                        {stat.value}
                      </div>
                      <div className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="w-[250px] xl:w-[300px] space-y-10 text-right">
                  {heroProof.slice(2, 4).map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <div className="font-semibold text-3xl xl:text-5xl tracking-[-0.04em] text-[#1D1D1F] dark:text-white tabular-nums">
                        {stat.value}
                      </div>
                      <div className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071E3] dark:text-[#2997FF] hover:underline"
                  >
                    <span>Jump to Selected Work</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Hairline scroll progress pinned strictly at bottom edge */}
          {!reducedMotion && (
            <div className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-black/[0.06] dark:bg-white/[0.08] z-30">
              <div
                ref={progressRef}
                style={{ transform: 'scaleX(0)' }}
                className="h-full w-full origin-left bg-[#1D1D1F] dark:bg-[#F5F5F7]"
              />
            </div>
          )}
        </div>

        {/* Reduced-motion desktop About section fallback */}
        {reducedMotion && (
          <section
            id="about"
            className="max-w-5xl mx-auto px-8 py-20 border-t border-black/[0.08] dark:border-white/[0.1] grid grid-cols-12 gap-10"
          >
            <div className="col-span-5 space-y-4">
              <p className="text-[13px] font-medium text-[#0071E3] dark:text-[#2997FF]">
                {aboutContent.kicker}
              </p>
              <h2 className="font-semibold text-3xl tracking-[-0.03em] text-[#1D1D1F] dark:text-[#F5F5F7] text-balance">
                Systems thinking meets execution.
              </h2>
              <p className="text-sm text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
                {aboutContent.paragraphs[0]}
              </p>
            </div>
            <div className="col-span-7 divide-y divide-black/[0.08] dark:divide-white/[0.1]">
              {aboutContent.pillars.map((pillar) => (
                <div key={pillar.id} className="py-4 first:pt-0 last:pb-0 space-y-1">
                  <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile & Tablet (< 1024px): Adaptive Fit-to-Screen Layout */}
      <div className="lg:hidden bg-white dark:bg-black">
        <section className="min-h-[100svh] max-w-3xl mx-auto px-5 sm:px-8 pt-20 pb-10 flex flex-col justify-between gap-6 text-center">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#0071E3] dark:text-[#2997FF]">
              {siteConfig.status}
            </p>
            <h1 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] text-[clamp(2.25rem,9vw,3.6rem)] leading-[1.03] tracking-[-0.04em] text-balance">
              Shivansh Mishra.
            </h1>
            <p className="text-xs sm:text-sm md:text-base font-medium text-[#6E6E73] dark:text-[#98989D]">
              {siteConfig.role}
            </p>
          </div>

          {/* Adaptive 16:9 Seamless Portrait — grows smoothly from phones to tablets */}
          <div className="relative mx-auto w-full max-w-[440px] sm:max-w-[580px] md:max-w-[660px] aspect-[16/9] overflow-hidden shrink-0">
            <img
              src={frameZeroUrl}
              alt={siteConfig.name}
              className="w-full h-full object-cover object-bottom brightness-[1.06] contrast-[1.04] dark:brightness-[0.98] dark:contrast-[1.08]"
              style={{ opacity: reducedMotion || !firstFrameReady ? 1 : 0 }}
            />
            {!reducedMotion && (
              <canvas
                ref={mobileCanvasRef}
                className="absolute inset-0 w-full h-full brightness-[1.06] contrast-[1.04] dark:brightness-[0.98] dark:contrast-[1.08]"
                aria-hidden="true"
              />
            )}
            <div className="pointer-events-none absolute inset-0 portrait-dissolve-mobile-light dark:hidden" />
            <div className="pointer-events-none absolute inset-0 hidden dark:block portrait-dissolve-mobile-dark" />
          </div>

          <div className="space-y-5">
            <p className="text-sm sm:text-[15px] text-[#6E6E73] dark:text-[#98989D] leading-relaxed max-w-[50ch] mx-auto">
              {siteConfig.pitch}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] text-xs sm:text-sm font-semibold whitespace-nowrap"
              >
                <span>Explore Live Demos</span>
                <ArrowDown className="w-4 h-4" />
              </a>
              <Link
                href={siteConfig.resumePath}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] text-xs sm:text-sm font-medium whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Resume</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium">
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                <GithubIcon className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                <LinkedinIcon className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-flex items-center gap-1.5 text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </section>

        {/* Proof Strip + Mobile About */}
        <section
          id="about-mobile"
          className="max-w-3xl mx-auto px-5 sm:px-8 py-16 border-t border-black/[0.08] dark:border-white/[0.12] space-y-12"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-left">
            {heroProof.map((stat) => (
              <div key={stat.label} className="space-y-0.5">
                <div className="font-semibold text-xl sm:text-2xl tracking-[-0.03em] text-[#1D1D1F] dark:text-white tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6 pt-8 border-t border-black/[0.08] dark:border-white/[0.12]">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#0071E3] dark:text-[#2997FF]">
                {aboutContent.kicker}
              </p>
              <h2 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] text-3xl leading-[1.08] tracking-[-0.035em] text-balance">
                Systems thinking meets execution.
              </h2>
              {aboutContent.paragraphs.map((p) => (
                <p key={p} className="text-[15px] text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
                  {p}
                </p>
              ))}
            </div>

            <div className="divide-y divide-black/[0.08] dark:divide-white/[0.12]">
              {aboutContent.pillars.map((pillar) => (
                <div key={pillar.id} className="py-4 space-y-1">
                  <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
