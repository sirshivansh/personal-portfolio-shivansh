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
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Deterministic pseudo-random helper so dot dispersion is stable & balanced
function seededNoise(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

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
    let currentSettle = staticMode ? 1 : 0;
    let targetSettle = staticMode ? 1 : 0;
    let isDark = document.documentElement.classList.contains('dark');

    const buildDots = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const spacing = width >= 1280 ? 54 : width >= 768 ? 48 : 42;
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

          // Keep center behind portrait ultra-quiet so it never competes with subject
          const nx = (gx - width / 2) / (width * 0.42);
          const ny = (gy - height * 0.52) / (height * 0.46);
          const centerDist = Math.sqrt(nx * nx + ny * ny);
          const alphaScale = clamp(0.32 + smoothstep(0.18, 0.95, centerDist) * 0.68, 0.25, 1);

          const angle = seededNoise(idx * 1.37) * Math.PI * 2;
          const dist = 16 + seededNoise(idx * 2.91) * 34;

          list.push({
            gridX: gx,
            gridY: gy,
            offsetX: Math.cos(angle) * dist,
            offsetY: Math.sin(angle) * dist,
            radius: 0.85 + seededNoise(idx * 4.13) * 0.55,
            alphaScale,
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

      // Whisper-quiet ~6-10% opacity so portrait & typography stay completely dominant
      const baseRgb = isDark ? '245, 245, 247' : '15, 23, 42';
      const accentRgb = isDark ? '56, 189, 248' : '0, 113, 227';
      const baseOpacity = isDark ? 0.085 : 0.072;
      const dispersion = 1 - settle;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const x = d.gridX + d.offsetX * dispersion;
        const y = d.gridY + d.offsetY * dispersion;

        // Every 13th dot carries a whisper of cyan accent once settled
        const isAccent = i % 13 === 0 && settle > 0.35;
        const alpha = d.alphaScale * baseOpacity * (isAccent ? 1.25 : 1);

        ctx.fillStyle = `rgba(${isAccent ? accentRgb : baseRgb}, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(x, y, isAccent ? d.radius + 0.2 : d.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const updateTargetFromScroll = () => {
      if (staticMode) return;
      const hero = document.getElementById('home');
      if (!hero) return;
      const scrollable = Math.max(1, hero.offsetHeight - window.innerHeight);
      // Settle smoothly from Hero top (0) into aligned architectural grid by Beat 2 (~0.48)
      targetSettle = smoothstep(0.02, 0.48, window.scrollY / scrollable);
    };

    const tick = () => {
      const diff = targetSettle - currentSettle;
      if (Math.abs(diff) > 0.001) {
        currentSettle += diff * 0.1;
        draw(currentSettle);
      }
      rafId = requestAnimationFrame(tick);
    };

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
    if (!staticMode) {
      window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', updateTargetFromScroll);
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
