'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { TOTAL_FRAMES, getFrameUrl } from '@/lib/frame-manifest';

export function useFramePreloader(enabled = true) {
  const imagesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let isCancelled = false;

    // 1. Load Frame 0 immediately with top priority so the portrait appears instantaneously
    const frame0 = new Image();
    frame0.decoding = 'async';
    frame0.src = getFrameUrl(0);

    const markFrame0 = () => {
      if (isCancelled) return;
      imagesRef.current.set(0, frame0);
      setFirstFrameReady(true);
    };

    if (frame0.complete && frame0.naturalWidth > 0) {
      markFrame0();
    } else {
      frame0.onload = markFrame0;
      frame0.onerror = () => {
        if (!isCancelled) setFirstFrameReady(true);
      };
    }

    // 2. Progressively preload remaining frames in background (prioritize keyframes first, then fill gaps)
    const remaining: number[] = [];
    // First pass: every 4th frame for rapid scrub coverage
    for (let i = 4; i < TOTAL_FRAMES; i += 4) remaining.push(i);
    // Second pass: fill remaining intermediate frames
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      if (i % 4 !== 0) remaining.push(i);
    }

    const CONCURRENCY = 6;
    let cursor = 0;

    const loadNext = () => {
      if (isCancelled || cursor >= remaining.length) return;
      const idx = remaining[cursor++];
      const img = new Image();
      img.decoding = 'async';
      img.src = getFrameUrl(idx);

      img.onload = () => {
        if (!isCancelled) {
          imagesRef.current.set(idx, img);
          loadNext();
        }
      };

      img.onerror = () => {
        if (!isCancelled) {
          loadNext();
        }
      };
    };

    for (let i = 0; i < CONCURRENCY; i++) {
      loadNext();
    }

    return () => {
      isCancelled = true;
    };
  }, [enabled]);

  // Nearest-loaded-frame fallback prevents flashing during fast scrubbing before all 152 frames finish
  const getBestFrame = useCallback((targetIndex: number): HTMLImageElement | undefined => {
    const map = imagesRef.current;
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(targetIndex)));
    const exact = map.get(clamped);
    if (exact && exact.complete && exact.naturalWidth > 0) return exact;

    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const prev = map.get(clamped - offset);
      if (prev && prev.complete && prev.naturalWidth > 0) return prev;
      const next = map.get(clamped + offset);
      if (next && next.complete && next.naturalWidth > 0) return next;
    }
    return undefined;
  }, []);

  return { imagesRef, firstFrameReady, getBestFrame };
}
