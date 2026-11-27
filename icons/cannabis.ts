import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import type { P } from './cloud.ts';
import { leafShape } from './leaf.ts';

/** Where the leaflets fan from (UI units). */
const HUB: P = [12, 16.75];

/** Leaflets: bearing (degrees clockwise from up), length and half-width, the centre one longest. */
const LEAFLETS = [
  [0, 14, 2.25],
  [-36, 11.25, 2],
  [36, 11.25, 2],
  [-74, 8.5, 1.75],
  [74, 8.5, 1.75],
] as const;

/**
 * Cannabis: a fan leaf, five of leaf's leaves (pointed at both ends) spreading from one point, the centre one
 * longest and the outer pairs shorter and lower, on a short stem. Solid: the leaflets fill; the stem stays a line.
 */
export default defineIcon({
  id: 'cannabis',
  tier: 'standard',
  tags: ['marijuana', 'weed', 'hemp', 'cbd', 'leaf', 'plant'],
  category: 'nature',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p } = ctx;
    const leaflets: Element[] = LEAFLETS.map(([deg, len, w]) => {
      const a = (deg * Math.PI) / 180;
      const tip: P = [HUB[0] + len * Math.sin(a), HUB[1] - len * Math.cos(a)];
      return leafShape(ctx, HUB, tip, w, 0, 1);
    });
    return {
      leaf: part(leaflets, { origin: p(...HUB) }),
      stem: part([line(p(...HUB), p(12, 21.25))]),
    };
  },
});
