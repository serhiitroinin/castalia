import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { alignFrame, box, type GuideAxis } from './align-start-vertical.ts';

/**
 * Space around: guides at both ends (u 2.5 and 21.5, run 2.5–21.5) and two boxes (reach 2, v 6–18) with equal gaps
 * between them and to each guide, each gap two strokes centre to centre (a stroke of clear space) but never under 3.25.
 * At 16 two boxes and three such gaps don't fit with a counter in each box, so the guides drop and the two boxes stay,
 * 5.5 wide with a 4.5 gap, cut to v 7–17. Unlike space-between, no box touches a guide.
 */
export function spacedAround(ctx: Ctx, axis: GuideAxis) {
  const pt = alignFrame(ctx, axis);
  const k = ctx.stroke / ctx.s(1);
  const [lo, hi, v0, v1] = [2.5, 21.5, 6, 18];
  if (k > 2) {
    const [w, g, a] = [5.5, 4.5, 12 - 4.5 / 2 - 5.5];
    return { boxes: part([box(ctx, pt, a, a + w, 7, 17), box(ctx, pt, a + w + g, a + 2 * w + g, 7, 17)]) };
  }
  const g = Math.max(2 * k, 3.25);
  const w = (hi - lo - 3 * g) / 2;
  const a = lo + g;
  const b = a + w + g;
  return {
    boxes: part([box(ctx, pt, a, a + w, v0, v1), box(ctx, pt, b, b + w, v0, v1)]),
    guide: part([line(pt(lo, lo), pt(lo, hi)), line(pt(hi, lo), pt(hi, hi))]),
  };
}

/** Guides at the left and right edges, two boxes with equal space between them and to each guide. Outline only. */
export default defineIcon({
  id: 'align-horizontal-space-around',
  tier: 'standard',
  tags: ['distribute', 'spacing', 'evenly', 'layout', 'flex', 'around'],
  category: 'text-editing',
  parts: (ctx) => spacedAround(ctx, 'vertical'),
});
