import { defineIcon, dot, part } from '@castalia/dsl';
import { ballRing, strokeK } from './ball-tennis.ts';

/** The holes sit on an equilateral triangle (circumradius 2.9 about a point just up and right of centre): finger holes
 * at the top and right, the thumb hole lower left (degrees, 0 = east, clockwise). */
const TRI = { c: [12.5, 11.25] as const, r: 2.9 };
const HOLES = [255, 15, 135] as const;

/**
 * Ball-bowling: the shared ball ring with three finger holes in a tilted triangle, just up and right of centre: two finger
 * holes above and right, the thumb hole lower left. The holes are filled dots a little larger than a stroke so they
 * read as holes, not seams. Solid: filled ball, holes cut out.
 */
export default defineIcon({
  id: 'ball-bowling',
  tier: 'standard',
  tags: ['bowling', 'ball', 'sport', 'ten pin', 'strike', 'alley'],
  category: 'sports',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const is16 = strokeK(ctx) > 2;
    const r = s(is16 ? 1.375 : 1.5);
    const holes = HOLES.map((deg): [number, number] => [
      TRI.c[0] + TRI.r * Math.cos((deg * Math.PI) / 180),
      TRI.c[1] + TRI.r * Math.sin((deg * Math.PI) / 180),
    ]);
    return {
      ball: part([ballRing(ctx, { fill: true }), ...holes.map((h) => dot(p(...h), r, { knock: solid }))]),
    };
  },
});
