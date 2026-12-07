export type Point = { x: number; y: number };

const COUNT = 12;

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
 * 12 heart points in px for a container w×h: ~70% of the width,
 * horizontally centered, vertically centered at ~38% of the height.
 * On short screens the heart is smaller and higher, to leave room for the finale text.
 */
export function heartPoints(w: number, h: number): Point[] {
  const pts = rawHeart();
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const rawW = maxX - minX;
  const rawH = maxY - minY;
  const compact = isCompact(h);
  const scale = Math.min((w * 0.7) / rawW, (h * (compact ? 0.27 : 0.42)) / rawH);
  const cx = w / 2;
  const cy = h * (compact ? 0.25 : 0.38);
  return pts.map((p) => ({
    x: cx + (p.x - (minX + rawW / 2)) * scale,
    y: cy + (p.y - (minY + rawH / 2)) * scale,
  }));
}

/** Short screens (iPhone SE, small Android) get a more compact finale layout. */
export function isCompact(h: number): boolean {
  return h < 720;
}

/** Bottom edge (px) of the heart for a given container, to place text below it. */
export function heartBottom(w: number, h: number): number {
  return Math.max(...heartPoints(w, h).map((p) => p.y));
}
