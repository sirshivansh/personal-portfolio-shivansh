export const TOTAL_FRAMES = 120;
export const FRAME_PATH = '/frames/';
export const FRAME_PREFIX = 'frame_';
export const FRAME_EXT = '.webp';

export function getFrameUrl(index: number): string {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, Math.floor(index) + 1));
  const padded = String(clamped).padStart(4, '0');
  return `${FRAME_PATH}${FRAME_PREFIX}${padded}${FRAME_EXT}`;
}

export const ALL_FRAME_URLS: string[] = Array.from({ length: TOTAL_FRAMES }, (_, i) => getFrameUrl(i));
