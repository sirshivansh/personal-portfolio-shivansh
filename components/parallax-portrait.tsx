'use client';

import { useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useFinePointer } from '@/hooks/useFinePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ParallaxPortraitProps {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
}

/**
 * Interactive 3D Parallax Portrait wrapper:
 * - Mouse-tracking tilt capped at ±maxTilt (default ±7deg) with smooth springs
 * - Soft cursor-following specular sheen + subtle cyan rim-light edge glow on hover
 * - Auto-disabled on touch/coarse-pointer devices & prefers-reduced-motion
 */
export function ParallaxPortrait({
  children,
  maxTilt = 7,
  className = '',
}: ParallaxPortraitProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const enabled = finePointer && !reducedMotion;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 210, damping: 26, mass: 0.65 });
  const rotateY = useSpring(rawRotateY, { stiffness: 210, damping: 26, mass: 0.65 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    rawRotateX.set(-py * maxTilt * 2);
    rawRotateY.set(px * maxTilt * 2);

    if (sheenRef.current) {
      const mx = ((e.clientX - rect.left) / rect.width) * 100;
      const my = ((e.clientY - rect.top) / rect.height) * 100;
      sheenRef.current.style.setProperty('--sx', `${mx.toFixed(1)}%`);
      sheenRef.current.style.setProperty('--sy', `${my.toFixed(1)}%`);
    }
  };

  const handleMouseEnter = () => {
    if (enabled) setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <div
      style={{ perspective: enabled ? '1000px' : undefined }}
      className={`relative ${className}`}
    >
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          enabled
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className="relative w-full h-full will-change-transform"
      >
        {children}

        {/* Subtle cursor-following specular sheen & delicate cyan rim-light */}
        {enabled && (
          <div
            ref={sheenRef}
            aria-hidden="true"
            style={{
              opacity: hovered ? 1 : 0,
              ['--sx' as string]: '50%',
              ['--sy' as string]: '45%',
            }}
            className="portrait-specular-sheen pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 ease-out"
          />
        )}
      </motion.div>
    </div>
  );
}
