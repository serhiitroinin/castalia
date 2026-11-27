import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * Elevator: the closed doors, a tall panel split down the middle into two leaves, with the call buttons beside them:
 * an up triangle over a down triangle. The doors keep two strokes of air from the buttons at every size, so they
 * narrow a little at 20 and 16. Solid: filled doors with the seam cut out, filled triangles.
 */
export default defineIcon({
  id: 'elevator',
  tier: 'standard',
  tags: ['lift', 'up', 'down', 'floor', 'building', 'call'],
  category: 'maps',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const v = (x: number, y: number, r = 0): [number, number, number] => [...p(x, y), s(r)];
    const k = strokeK(ctx);
    const small = k > 2;
    const cx = 19.25;
    const half = 2;
    const [tip, base] = small ? [7.25, 9.5] : [7.25, 10];
    const right = cx - half - 2 * k - 0.25;
    const left = 2.75;
    const tri = (a: number, b: number) =>
      polygon([v(cx, a, 1.2), v(cx + half, b), v(cx - half, b)], { fill: true });
    return {
      doors: part(
        [
          polygon([v(left, 3, 2), v(right, 3, 2), v(right, 21, 1.2), v(left, 21, 1.2)], { fill: true }),
          line(p((left + right) / 2, 3), p((left + right) / 2, 21), solid ? { knock: true } : {}),
        ],
        { origin: p((left + right) / 2, 12) },
      ),
      buttons: part([tri(tip, base), tri(24 - tip, 24 - base)], { origin: p(cx, 12) }),
    };
  },
});
