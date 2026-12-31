'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMicroSfx } from '@/components/micro-sfx-provider';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  isAccent: boolean;
  phase: number;
}

const PHRASES = ['BUILD. SHIP. SCALE.', 'SYSTEMS × CRAFT', 'CLEAN ARCHITECTURE'] as const;

export function ParticleTextSection() {
  const reducedMotion = useReducedMotion();
  const { playTick } = useMicroSfx();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const phrase = PHRASES[phraseIdx];

  useEffect(() => {
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let rafId = 0;
    let isDark = document.documentElement.classList.contains('dark');
    let time = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      radius: 105,
    };

    const samplePhrase = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(180, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const offscreen = document.createElement('canvas');
      offscreen.width = Math.floor(width);
      offscreen.height = Math.floor(height);
      const octx = offscreen.getContext('2d');
      if (!octx) return;

      const fontSize = Math.max(
        30,
        Math.min(118, Math.floor((Math.min(width, 1280) / Math.max(phrase.length, 10)) * 1.48))
      );
      octx.clearRect(0, 0, offscreen.width, offscreen.height);
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.font = `700 ${fontSize}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, system-ui, sans-serif`;
      octx.fillText(phrase, offscreen.width / 2, offscreen.height / 2);

      const imgData = octx.getImageData(0, 0, offscreen.width, offscreen.height).data;
      const step = width < 540 ? 4 : width < 1024 ? 5 : 6;
      const targets: { x: number; y: number; accent: boolean }[] = [];

      for (let y = 0; y < offscreen.height; y += step) {
        for (let x = 0; x < offscreen.width; x += step) {
          const alpha = imgData[(y * offscreen.width + x) * 4 + 3];
          if (alpha > 135) {
            // Subtle, restrained accent sprinkling strictly on dots/end glyph
            const isAccent = Math.random() < 0.085;
            targets.push({ x, y, accent: isAccent });
          }
        }
      }

      particles = targets.map((t, i) => {
        const existing = particles[i];
        return {
          x: existing ? existing.x : t.x + (Math.random() - 0.5) * 40,
          y: existing ? existing.y : t.y + (Math.random() - 0.5) * 40,
          vx: existing ? existing.vx : 0,
          vy: existing ? existing.vy : 0,
          tx: t.x,
          ty: t.y,
          size: width < 540 ? 1.25 : 1.5,
          isAccent: t.accent,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const tick = () => {
      time += 0.02;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const baseRgb = isDark ? '241, 245, 249' : '11, 17, 32';
      const accentRgb = isDark ? '56, 189, 248' : '37, 99, 235';
      const rSq = pointer.radius * pointer.radius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const breatheX = Math.sin(time + p.phase) * 0.35;
        const breatheY = Math.cos(time * 0.85 + p.phase) * 0.35;
        p.vx += (p.tx + breatheX - p.x) * 0.09;
        p.vy += (p.ty + breatheY - p.y) * 0.09;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < rSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / pointer.radius) * 7.2;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        const speed = Math.min(1, Math.hypot(p.vx, p.vy) * 0.14);
        const alpha = p.isAccent ? 0.92 : 0.72 + speed * 0.24;
        ctx.fillStyle = `rgba(${p.isAccent ? accentRgb : baseRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + speed * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    const setPointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
    };

    const onMouseMove = (e: MouseEvent) => setPointer(e.clientX, e.clientY);
    const onMouseLeave = () => {
      pointer.active = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) setPointer(t.clientX, t.clientY);
    };
    const onTouchEnd = () => {
      pointer.active = false;
    };

    const observer = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const onResize = () => samplePhrase();
    samplePhrase();

    canvas.addEventListener('mousemove', onMouseMove, { passive: true });
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    canvas.addEventListener('touchend', onTouchEnd);
    window.addEventListener('resize', onResize, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', onResize);
    };
  }, [phrase, reducedMotion]);

  const cyclePhrase = () => {
    playTick();
    setPhraseIdx((prev) => (prev + 1) % PHRASES.length);
  };

  return (
    <section
      aria-label="Engineering ethos"
      className="relative w-full py-12 sm:py-20 bg-canvas overflow-hidden"
    >
      {/* Seamless full-bleed particle typography embedded directly on the canvas (zero outer card/box) */}
      <div
        ref={containerRef}
        data-cursor="SCATTER"
        onClick={cyclePhrase}
        title="Click to cycle statement"
        className="relative w-full h-[180px] sm:h-[220px] lg:h-[260px] cursor-pointer select-none"
      >
        {reducedMotion ? (
          <div className="w-full h-full flex items-center justify-center px-6">
            <span className="font-bold text-ink text-[clamp(2rem,6vw,5rem)] tracking-[-0.04em] text-center">
              {phrase}
            </span>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="w-full h-full block touch-none"
          />
        )}
      </div>

      {/* Whisper-quiet inline caption (feels native to the editorial rhythm) */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted/75">
        <span>Engineering Ethos · 0{phraseIdx + 1} / 0{PHRASES.length}</span>
        <button
          type="button"
          onClick={cyclePhrase}
          className="hover:text-accent transition-colors cursor-pointer"
        >
          Click phrase to shift →
        </button>
      </div>
    </section>
  );
}
