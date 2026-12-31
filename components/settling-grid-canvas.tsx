'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface DotSeed {
  gridX: number;
  gridY: number;
  offsetX: number;
  offsetY: number;
  radius: number;
  alphaScale: number;
  accentTint: boolean;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function seededNoise(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Interactive Magnetic Dot-Field Canvas
 * - Reacts physically to pointer sweep with soft radial magnetic wave + electric blue/cyan glow
 * - Settles into aligned architectural grid as scroll progresses into Beat 2
 * - Strictly viewport-gated (IntersectionObserver) and pauses when document.hidden === true
 * - DPR capped at 1.5 for 60fps performance
 */
export function SettlingGridCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isLowPowerViewport =
      window.innerWidth < 768 ||
      window.matchMedia('(pointer: coarse)').matches;
    const staticMode = reducedMotion || isLowPowerViewport;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots: DotSeed[] = [];
    let rafId = 0;
    let isInView = true;
    let isPageVisible = !document.hidden;
    let currentSettle = staticMode ? 1 : 0;
    let targetSettle = staticMode ? 1 : 0;
    let isDark = document.documentElement.classList.contains('dark');

    // Cursor position in canvas-local CSS pixels (smoothly lerped)
    let pointerX = -9999;
    let pointerY = -9999;
    let targetPointerX = -9999;
    let targetPointerY = -9999;
    let pointerEnergy = 0;
    let targetEnergy = 0;

    const buildDots = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const spacing = width >= 1280 ? 52 : width >= 768 ? 46 : 42;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const padX = (width - (cols - 1) * spacing) / 2;
      const padY = (height - (rows - 1) * spacing) / 2;

      const list: DotSeed[] = [];
      let idx = 1;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const gx = padX + c * spacing;
          const gy = padY + r * spacing;

          // Keep center behind portrait ultra-quiet
          const nx = (gx - width / 2) / (width * 0.4);
          const ny = (gy - height * 0.52) / (height * 0.46);
          const centerDist = Math.sqrt(nx * nx + ny * ny);
          const alphaScale = clamp(0.26 + smoothstep(0.16, 0.92, centerDist) * 0.74, 0.2, 1);

          const angle = seededNoise(idx * 1.37) * Math.PI * 2;
          const dist = 12 + seededNoise(idx * 2.91) * 28;

          list.push({
            gridX: gx,
            gridY: gy,
            offsetX: Math.cos(angle) * dist,
            offsetY: Math.sin(angle) * dist,
            radius: 0.85 + seededNoise(idx * 4.13) * 0.5,
            alphaScale,
            accentTint: idx % 13 === 0,
          });
          idx++;
        }
      }

      dots = list;
    };

    const draw = (settle: number) => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const baseRgb = isDark ? '226, 232, 240' : '11, 17, 32';
      const accentRgb = isDark ? '56, 189, 248' : '37, 99, 235';
      const cyanRgb = isDark ? '34, 211, 238' : '8, 145, 178';
      const baseOpacity = isDark ? 0.085 : 0.072;
      const dispersion = 1 - settle;
      const radiusField = 175;
      const radiusFieldSq = radiusField * radiusField;
      const hasPointer = pointerEnergy > 0.01 && !staticMode;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let x = d.gridX + d.offsetX * dispersion;
        let y = d.gridY + d.offsetY * dispersion;
        let r = d.radius;
        let rgb = d.accentTint && settle > 0.35 ? accentRgb : baseRgb;
        let alpha = d.alphaScale * baseOpacity * (d.accentTint && settle > 0.35 ? 1.35 : 1);

        if (hasPointer) {
          const dx = x - pointerX;
          const dy = y - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusFieldSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / radiusField;
            const wave = falloff * falloff * pointerEnergy;
            // Subtle radial magnetic push wave
            const push = wave * 11;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
            r += wave * 1.15;
            rgb = falloff > 0.52 ? cyanRgb : accentRgb;
            alpha = Math.min(0.68, alpha + wave * (isDark ? 0.48 : 0.36) * d.alphaScale);
          }
        }

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const updateTargetFromScroll = () => {
      if (staticMode) return;
      const hero = document.getElementById('home');
      if (!hero) return;
      const scrollable = Math.max(1, hero.offsetHeight - window.innerHeight);
      targetSettle = smoothstep(0.02, 0.46, window.scrollY / scrollable);
    };

    const scheduleTick = () => {
      if (!rafId && !staticMode && isInView && isPageVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      rafId = 0;
      if (!isInView || !isPageVisible || staticMode) return;

      const diff = targetSettle - currentSettle;
      const settleMoving = Math.abs(diff) > 0.001;
      if (settleMoving) {
        currentSettle += diff * 0.1;
      }

      const pdx = targetPointerX - pointerX;
      const pdy = targetPointerY - pointerY;
      const ediff = targetEnergy - pointerEnergy;
      const pointerMoving = Math.abs(pdx) > 0.25 || Math.abs(pdy) > 0.25 || Math.abs(ediff) > 0.006;

      if (pointerMoving) {
        pointerX += pdx * 0.18;
        pointerY += pdy * 0.18;
        pointerEnergy += ediff * 0.12;
      }

      if (settleMoving || pointerMoving) {
        draw(currentSettle);
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: MouseEvent) => {
      if (staticMode || !isInView) return;
      const rect = canvas.getBoundingClientRect();
      targetPointerX = e.clientX - rect.left;
      targetPointerY = e.clientY - rect.top;
      if (pointerX < -1000) {
        pointerX = targetPointerX;
        pointerY = targetPointerY;
      }
      targetEnergy = 1;
      scheduleTick();
    };

    const onPointerLeave = () => {
      targetEnergy = 0;
      scheduleTick();
    };

    const onScroll = () => {
      updateTargetFromScroll();
      scheduleTick();
    };

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) {
        scheduleTick();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        if (isInView) {
          scheduleTick();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const observer = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains('dark');
      if (nextDark !== isDark) {
        isDark = nextDark;
        draw(currentSettle);
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const onResize = () => {
      buildDots();
      draw(currentSettle);
    };

    buildDots();
    updateTargetFromScroll();
    currentSettle = targetSettle;
    draw(currentSettle);

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (!staticMode) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('mousemove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none w-full h-full ${className}`}
    />
  );
}
