import { defineIcon, dot, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { cameraParts, clearOf } from './camera.ts';

/**
 * AI sparkle: a four-point star, its sides pinched toward the centre (quadratic curves whose control
 * points sit `pinch` of the radius out on the diagonals). `c` and `R` in UI units; the tips sit `R`
 * from the centre on the axes.
 */
export function sparkle({ p, s }: Ctx, c: Vec, R: number, pinch = 0.18): Element {
  const [x, y] = p(...c);
  const r = s(R);
  const k = s(R * pinch);
  const f = (n: number): string => String(Math.round(n * 1000) / 1000);
  const tips: Vec[] = [[x, y - r], [x + r, y], [x, y + r], [x - r, y]];
  const ctrl: Vec[] = [[x + k, y - k], [x + k, y + k], [x - k, y + k], [x - k, y - k]];
  let d = `M${f(tips[0]![0])} ${f(tips[0]![1])}`;
  for (let i = 0; i < 4; i++) {
    const t = tips[(i + 1) % 4]!;
    d += `Q${f(ctrl[i]![0])} ${f(ctrl[i]![1])} ${f(t[0])} ${f(t[1])}`;
  }
  return path(d + 'Z');
}

/** Small star of the cluster (radius, UI units). At 16 and 20px it is a dot instead. */
export const SMALL_R = 1.25;

/**
 * AI sparkles: the shared mark for every -ai variant. A large four-point star at `c` (radius `R`) and a
 * small one `off` up and `off` right of it on the diagonal, where the large star's pinched sides leave
 * the most room. At 16 and 20px the small star is a dot (a star that small closes into a blob). UI units.
 */
export function sparkles(ctx: Ctx, c: Vec, R: number, off: number): Element[] {
  const sc: Vec = [c[0] + off, c[1] - off];
  const small = ctx.stroke / ctx.s(1) > 1.6 ? dot(ctx.p(...sc)) : sparkle(ctx, sc, SMALL_R);
  return [sparkle(ctx, c, R), small];
}

/**
 * Cluster placement per size (UI units): the large star in the corner beside the hump, the small one
 * above and right. At 16 and 20px the star shrinks and its tips keep clear of the lens's and body's
 * snap anchors, so pixel snapping does not squeeze the lens; the 16px dot sits on a pixel-snap line
 * (20.625 3.375) just inside the body's right edge.
 */
const spark = (k: number): { c: Vec; R: number; off: number } =>
  k > 2 ? { c: [17.625, 6.375], R: 2.25, off: 3 } : k > 1.6 ? { c: [18.25, 6.5], R: 2.5, off: 3 } : { c: [17, 7], R: 3, off: 3.75 };

/**
 * Camera-ai: the camera (no flash) with the sparkles cluster at its top-right corner, the body cut back
 * around it with the badge gap, as camera-plus does with its plus.
 */
export default defineIcon({
  id: 'camera-ai',
  tier: 'rich',
  tags: ['camera', 'ai', 'smart camera', 'magic', 'sparkles', 'ai photo'],
  category: 'media',
  parts: (ctx) => {
    const cam = cameraParts(ctx, { flash: false });
    const { c, R, off } = spark(ctx.stroke / ctx.s(1));
    const marks = sparkles(ctx, c, R, off);
    return { ...cam, body: part(clearOf(ctx, cam.body.elements as Element[], marks)), sparkle: part(marks) };
  },
});
