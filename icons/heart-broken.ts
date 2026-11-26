import { defineIcon, part, polyline } from '@castalia/dsl';
import { heartHighlight, heartOutline, is16 } from './heart-plus.ts';

/**
 * Heart-broken: the heart with a zigzag crack running down from the notch: three sharp turns that
 * stop two thirds of the way to the point, so the crack stays clear of the narrowing lower sides.
 * It starts at the notch of whichever outline the size uses (7 at 16, 6.8 above).
 */
export default defineIcon({
  id: 'heart-broken',
  tier: 'standard',
  tags: ['heartbreak', 'sad', 'breakup', 'dislike', 'love', 'emotion'],
  category: 'status',
  parts: (ctx) => {
    const { p } = ctx;
    const top = is16(ctx) ? p(12, 7) : p(12, 6.8);
    const crack = polyline([top, p(10.25, 10.25), p(13.75, 13), p(11.25, 16.25)]);
    return {
      heart: part([heartOutline(ctx), heartHighlight(ctx)], { origin: p(12, 12) }),
      crack: part([crack]),
    };
  },
});
