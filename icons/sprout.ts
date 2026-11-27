import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import type { P } from './cloud.ts';
import { leafShape } from './leaf.ts';

const mid = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * Sprout: a seedling standing on a short line of soil, its stem opening at the top into two of leaf's leaves
 * (tapered at the base, so they part cleanly), a smaller one out to the left and a larger one up to the right,
 * each with a midrib from 20px. Solid: the leaves fill with their midribs cut out; stem and soil stay lines.
 */
export default defineIcon({
  id: 'sprout',
  tier: 'standard',
  tags: ['seedling', 'plant', 'growth', 'garden', 'grow', 'eco'],
  category: 'nature',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p } = ctx;
    const B: P = [12, 12.25];
    const LT: P = [3, 8.25];
    const RT: P = [20.75, 3.5];
    return {
      soil: part([line(p(6.5, 21), p(17.5, 21))]),
      stem: part([line(p(12, 21), p(...B))]),
      left: part([leafShape(ctx, B, LT, 3.25, -0.15, 0.6), line(p(...B), p(...mid(B, LT, 0.55)), { knock: true, min: 20 })], {
        origin: p(...B),
      }),
      right: part([leafShape(ctx, B, RT, 4, 0.15, 0.6), line(p(...B), p(...mid(B, RT, 0.55)), { knock: true, min: 20 })], {
        origin: p(...B),
      }),
    };
  },
});
