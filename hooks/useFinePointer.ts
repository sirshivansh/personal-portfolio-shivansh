'use client';

import { useEffect, useState } from 'react';

/**
 * Returns true only on fine-pointer hover-capable devices (mouse/trackpad).
 * Automatically returns false on touch/coarse-pointer devices so mobile
 * scrolling stays locked at 60fps with zero 3D tilt or magnetic jitter.
 */
export function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return fine;
}
