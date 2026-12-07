export type Point = { x: number; y: number };

const COUNT = 12;
/** Room for a star's glow around each point, px. */
const GLOW = 22;
/** The heart never gets smaller than this (px tall), even on tiny screens. */
const MIN_HEIGHT = 110;

/** Raw heart curve points (math units, y grows downward). */
function rawHeart(): Point[] {
  return Array.from({ length: COUNT }, (_, i) => {
    const t = (i * 2 * Math.PI) / COUNT;
    return {
      x: 16 * Math.sin(t) ** 3,
      y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
    };
  });
}

/**
 * 12 heart points in px, fitted into the free band [top, bottom] of a container of width w:
 * at most ~70% of the width and ~42% of the full height, centered in the band.
 * The band is what's left above the finale text, so the heart shrinks on short screens
 * (Safari with toolbars, in-app browsers) instead of pushing the text off-screen.
 */
export function heartPoints(w: number, h: number, top: number, bottom: number): Point[] {
  const pts = rawHeart();
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const rawW = maxX - minX;
  const rawH = maxY - minY;

  const band = Math.max(MIN_HEIGHT, bottom - top - GLOW * 2);
  const scale = Math.min((w * 0.7) / rawW, (h * 0.42) / rawH, band / rawH);
  const cx = w / 2;
  const cy = top + Math.max(MIN_HEIGHT, bottom - top) / 2;
  return pts.map((p) => ({
    x: cx + (p.x - (minX + rawW / 2)) * scale,
    y: cy + (p.y - (minY + rawH / 2)) * scale,
  }));
}

/** Short screens (iPhone SE, small Android, in-app browsers) get a tighter finale layout. */
export function isCompact(h: number): boolean {
  return h < 760;
}
