'use client';

import { useEffect, useRef } from 'react';
import { useFinePointer } from '@/hooks/useFinePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface TrailNode {
  x: number;
  y: number;
  age: number;
  maxAge: number;
}

interface RippleWave {
  x: number;
  y: number;
  age: number;
  maxAge: number;
}

/**
 * Fluid Awwwards-Tier Optical Cursor System
 * - Velocity-squashed liquid optical halo that aligns smoothly with movement direction
 * - Subtle electric cyan → violet gradient filament trail on fast mouse motion (GPU canvas)
 * - Soft luminous press wave on click
 * - Contextual glass action pill (`VIEW ↗`, `DRAG ↔`, `3D`, `SCATTER`, `COPY`, `OPEN ↗`)
 * - Strictly disabled on touch/coarse-pointer devices & prefers-reduced-motion
 */
export function CursorAura() {
  const isFine = useFinePointer();
  const reducedMotion = useReducedMotion();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const pillLabelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!isFine || reducedMotion) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas) {
        canvas.width = Math.round(vw * dpr);
        canvas.height = Math.round(vh * dpr);
      }
    };
    resize();

    let isDark = document.documentElement.classList.contains('dark');
    const themeObs = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    let rafId = 0;
    let lastTime = performance.now();
    let visible = false;
    let pressing = false;
    let hovering = false;
    let textInput = false;
    let stamp = '';

    let tx = -200;
    let ty = -200;
    let rx = -200;
    let ry = -200;
    let lastSampleX = -200;
    let lastSampleY = -200;
    let curAngle = 0;
    let curStretch = 0;

    const trail: TrailNode[] = [];
    const ripples: RippleWave[] = [];

    const inspectTarget = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        return { stamp: '', hovering: false, textInput: false };
      }
      if (el.closest('input:not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]')) {
        return { stamp: '', hovering: false, textInput: true };
      }
      const customEl = el.closest<HTMLElement>('[data-cursor]');
      if (customEl) {
        const label = customEl.getAttribute('data-cursor')?.trim() || '';
        if (label) return { stamp: label, hovering: true, textInput: false };
      }
      const anchor = el.closest<HTMLAnchorElement>('a[href]');
      if (anchor) {
        return {
          stamp: anchor.getAttribute('target') === '_blank' ? 'OPEN ↗' : '',
          hovering: true,
          textInput: false,
        };
      }
      if (el.closest('button, [role="button"], [role="tab"], select')) {
        return { stamp: '', hovering: true, textInput: false };
      }
      return { stamp: '', hovering: false, textInput: false };
    };

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        rx = tx;
        ry = ty;
        lastSampleX = tx;
        lastSampleY = ty;
      }

      const d = Math.hypot(tx - lastSampleX, ty - lastSampleY);
      if (d > 5) {
        trail.push({ x: tx, y: ty, age: 0, maxAge: 280 });
        if (trail.length > 26) trail.shift();
        lastSampleX = tx;
        lastSampleY = ty;
      }

      visible = true;
      const state = inspectTarget(e.target);
      stamp = state.stamp;
      hovering = state.hovering;
      textInput = state.textInput;
    };

    const onDown = (e: MouseEvent) => {
      pressing = true;
      ripples.push({ x: e.clientX, y: e.clientY, age: 0, maxAge: 380 });
      if (ripples.length > 5) ripples.shift();
    };

    const onUp = () => {
      pressing = false;
    };

    const onLeave = () => {
      visible = false;
      hovering = false;
      stamp = '';
      textInput = false;
    };

    const tick = (now: number) => {
      const dt = Math.min(48, Math.max(4, now - lastTime));
      lastTime = now;

      const dx = tx - rx;
      const dy = ty - ry;
      rx += dx * 0.19;
      ry += dy * 0.19;

      const speed = Math.hypot(dx, dy);
      const targetStretch = Math.min(0.42, speed * 0.011);
      curStretch += (targetStretch - curStretch) * 0.22;
      if (speed > 0.6) {
        curAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
      }

      const showCursor = visible && !textInput;

      // Exact center micro-dot (instant tracking, crisp electric cyan)
      if (dotRef.current) {
        const dotScale = pressing ? 0.65 : stamp ? 0 : hovering ? 0.55 : 1;
        dotRef.current.style.opacity = showCursor && !stamp ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(2)})`;
      }

      // Liquid velocity-squashed optical lens halo
      if (ringRef.current) {
        const baseScale = pressing ? 0.78 : hovering ? 1.55 : 1;
        const sx = baseScale * (1 + (stamp ? 0 : curStretch));
        const sy = baseScale * (1 - (stamp ? 0 : curStretch * 0.55));
        ringRef.current.style.opacity = showCursor && !stamp ? (hovering ? '0.95' : '0.58') : '0';
        ringRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${curAngle.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }

      // Contextual frosted action pill (`VIEW ↗`, `DRAG ↔`, `3D`, `SCATTER`, `COPY`)
      if (pillRef.current && pillLabelRef.current) {
        if (stamp && pillLabelRef.current.textContent !== stamp) {
          pillLabelRef.current.textContent = stamp;
        }
        const showPill = showCursor && Boolean(stamp);
        const pScale = pressing ? 0.92 : showPill ? 1 : 0.78;
        pillRef.current.style.opacity = showPill ? '1' : '0';
        pillRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) scale(${pScale.toFixed(2)})`;
      }

      // GPU canvas: luminous cyan→violet velocity filament + click wave
      if (ctx) {
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, vw, vh);

        const primaryRgb = isDark ? '56, 189, 248' : '37, 99, 235';
        const violetRgb = isDark ? '139, 92, 246' : '124, 58, 237';

        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].age += dt;
          if (trail[i].age >= trail[i].maxAge) trail.splice(i, 1);
        }

        if (trail.length >= 2) {
          ctx.lineCap = 'round';
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const life = 1 - p1.age / p1.maxAge;
            const alpha = life * life * (isDark ? 0.34 : 0.24);
            if (alpha < 0.01) continue;

            const ratio = i / trail.length;
            ctx.strokeStyle =
              ratio > 0.55
                ? `rgba(${primaryRgb}, ${alpha.toFixed(3)})`
                : `rgba(${violetRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = Math.max(0.6, life * 2.1);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        for (let i = ripples.length - 1; i >= 0; i--) {
          const w = ripples[i];
          w.age += dt;
          if (w.age >= w.maxAge) {
            ripples.splice(i, 1);
            continue;
          }
          const t = w.age / w.maxAge;
          const easeOut = 1 - Math.pow(1 - t, 3);
          const radius = 6 + easeOut * 28;
          ctx.strokeStyle = `rgba(${primaryRgb}, ${((1 - t) * 0.55).toFixed(3)})`;
          ctx.lineWidth = 1.25 * (1 - t * 0.5);
          ctx.beginPath();
          ctx.arc(w.x, w.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      themeObs.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isFine, reducedMotion]);

  if (!isFine || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] overflow-hidden no-print"
    >
      {/* GPU Canvas for cyan→violet velocity filament + click pulse */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Liquid velocity-stretched optical halo */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full border border-accent/70 bg-accent/5 shadow-[0_0_24px_-8px_var(--accent)] opacity-0 will-change-transform"
        style={{ transition: 'opacity 160ms ease' }}
      />

      {/* Razor-sharp instant center anchor */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)] opacity-0 will-change-transform"
        style={{ transition: 'opacity 140ms ease' }}
      />

      {/* Contextual frosted action pill */}
      <div
        ref={pillRef}
        className="fixed top-0 left-0 opacity-0 will-change-transform"
        style={{ transition: 'opacity 160ms ease' }}
      >
        <span
          ref={pillLabelRef}
          className="inline-flex items-center px-3 py-1 rounded-full bg-surface/90 backdrop-blur-md border border-accent/60 text-accent font-mono text-[10px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap shadow-[0_8px_26px_-8px_rgba(56,189,248,0.45)]"
        />
      </div>
    </div>
  );
}
