import { defineIcon, part, path, polygon, transformPath, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The mirror axis (x 12) runs 2.75–21.25; the triangles stand on a baseline at 18.5 and rise to 5.5. */
const AXIS = [2.75, 21.25] as const;
const TOP = 5.5;
const BASE = 18.5;
const OUTER = 2.25;

/**
 * The flip drawing (UI units, centrelines): a dashed mirror axis down the middle (three dashes with border-style's
 * gap, two strokes on the centreline) between two right triangles reflected in it, their upright edges facing the
 * axis two strokes off it and their points out to each side. Corners: joint reach 1.5, the upright corners 2.
 * `vertical` swaps x and y (the drawing turned a quarter: axis level, triangles above and below it), for
 * flip-vertical. Parts: `axis` and the two triangles (`left`/`right`, or `top`/`bottom` when vertical).
 */
export function flipParts(ctx: Ctx, vertical = false) {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const gap = 2 * k;
  const dash = (AXIS[1] - AXIS[0] - 2 * gap) / 3;
  const axis = [0, 1, 2]
    .map((i) => (vertical ? `M${AXIS[0] + i * (dash + gap)} 12h${dash}` : `M12 ${AXIS[0] + i * (dash + gap)}v${dash}`))
    .join('');
  const e = 2 * k + 0.25;
  const q = (x: number, y: number) => (vertical ? p(y, x) : p(x, y));
  const tri = (dir: 1 | -1) =>
    polygon([
      [...q(12 + dir * e, TOP), s(1.5)],
      [...q(12 + dir * e, BASE), s(2)],
      [...q(dir === 1 ? 24 - OUTER : OUTER, BASE), s(1.5)],
    ]);
  const axisPart = part([path(transformPath(axis, { scale: s(1) }))]);
  return vertical
    ? { axis: axisPart, top: part([tri(-1)]), bottom: part([tri(1)]) }
    : { axis: axisPart, left: part([tri(-1)]), right: part([tri(1)]) };
}

/** Flip-horizontal: `flipParts` upright, the axis running top to bottom. No solid. */
export default defineIcon({
  id: 'flip-horizontal',
  tier: 'standard',
  tags: ['mirror', 'reflect', 'flip', 'symmetry', 'transform', 'horizontal'],
  category: 'design',
  parts: (ctx) => flipParts(ctx),
});
