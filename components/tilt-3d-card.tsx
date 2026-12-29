'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useFinePointer } from '@/hooks/useFinePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Tilt3DCardProps {
  children: ReactNode;
  maxTilt?: number;
  perspective?: number;
  className?: string;
}

/**
 * Reusable spring-based 3D perspective tilt wrapper.
 * Supports inner layered depth (`preserve-3d` + `translateZ`) while
 * disabling smoothly on touch/coarse-pointer devices and reduced motion.
 */
export function Tilt3DCard({
  children,
  maxTilt = 5,
  perspective = 1000,
  className = '',
}: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const enabled = finePointer && !reducedMotion;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 28, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 28, mass: 0.5 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    rawRotateX.set(-py * maxTilt * 2);
    rawRotateY.set(px * maxTilt * 2);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <div
      style={{ perspective: enabled ? `${perspective}px` : undefined }}
      className={className}
    >
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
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
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
