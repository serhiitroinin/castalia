import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/**
 * Peace: circle's ring (circle-play's `ringMedia`, ink on the circle keyline) with the sign's three strokes: one
 * vertical diameter and two legs from the centre down to the ring at 45° either side of six o'clock. Every end
 * stops on the ring's centreline, as ban's bar does, so the joins carry no knot of ink. No solid.
 */
export default defineIcon({
  id: 'peace',
  tier: 'standard',
  tags: ['peace sign', 'pacifism', 'harmony', 'symbol', 'no war', 'hippie'],
  category: 'communication',
  parts: (ctx) => {
    const { p, s, hw } = ctx;
    const [cx, cy] = p(12, 12);
    const end = s(10) - 2 * hw;
    const d = end / Math.SQRT2;
    return {
      ring: ringMedia(ctx, []).ring,
      sign: part([
        line([cx, cy - end], [cx, cy + end]),
        polyline([[cx - d, cy + d], [cx, cy], [cx + d, cy + d]]),
      ]),
    };
  },
});
