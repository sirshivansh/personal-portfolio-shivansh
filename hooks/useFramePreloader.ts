'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { TOTAL_FRAMES, getFrameUrl } from '@/lib/frame-manifest';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function useFramePreloader(enabled = true) {
  const imagesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let isCancelled = false;
    let idleTimer: number | undefined;

    // 1. Always load Frame 0 immediately with top priority for instant first paint
    const frame0 = new Image();
    frame0.decoding = 'async';
    frame0.fetchPriority = 'high';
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

    // Detect bandwidth / viewport profile to dramatically cut mobile payload
    const nav = navigator as Navigator & { connection?: NetworkInformationLike };
    const connection = nav.connection;
    const isSaveData = Boolean(connection?.saveData);
    const effectiveType = connection?.effectiveType || '';
    const isSlowNetwork = effectiveType === 'slow-2g' || effectiveType === '2g';
    const isMobileViewport = window.innerWidth < 1024;

    // Skip background sequence preload entirely on Save-Data or 2G networks
    if (isSaveData || isSlowNetwork) {
      return () => {
        isCancelled = true;
      };
    }

    const startBackgroundPreload = () => {
      if (isCancelled) return;

      const remaining: number[] = [];

      if (isMobileViewport) {
        // Mobile optimization: load only every 8th keyframe (~19 frames instead of 151 = ~87% smaller!)
        for (let i = 8; i < TOTAL_FRAMES; i += 8) remaining.push(i);
      } else {
        // Desktop: prioritize every 4th frame for instant scrub responsiveness, then fill gaps
        for (let i = 4; i < TOTAL_FRAMES; i += 4) remaining.push(i);
        for (let i = 1; i < TOTAL_FRAMES; i++) {
          if (i % 4 !== 0) remaining.push(i);
        }
      }

      const CONCURRENCY = isMobileViewport ? 2 : 4;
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
    };

    // Defer background preload slightly after first paint so JS/images/fonts stay snappy
    idleTimer = window.setTimeout(startBackgroundPreload, isMobileViewport ? 450 : 200);

    return () => {
      isCancelled = true;
      if (idleTimer !== undefined) window.clearTimeout(idleTimer);
    };
  }, [enabled]);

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
