import { circle, defineIcon, line, part, type Vec } from '@castalia/dsl';
import { biteRadius, bitten } from './image.ts';

/**
 * Magnifier at the badge: search's lens (ring, handle at 45°) scaled down: ring r 2.75 at (17.25, 17.25),
 * handle from just off the rim out to 21.25. 16px: ring r 2.5 so its hole stays open.
 */
const LENS = { c: [17.25, 17.25] as Vec, tip: 21.25 } as const;
const lensR = (k: number): number => (k > 2 ? 2.5 : 2.75);

/**
 * image with a small magnifier in a round bite at the bottom right (centred on the ring; the handle
 * runs out into the opened corner): find or reverse-search a picture. No solid.
 */
export default defineIcon({
  id: 'image-search',
  tier: 'standard',
  tags: ['search images', 'find photo', 'reverse search', 'picture', 'magnifier', 'photo'],
  category: 'media',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const r = lensR(stroke / s(1));
    const [cx, cy] = LENS.c;
    const rim = cx + (r * Math.SQRT1_2);
    return {
      ...bitten(ctx, p(cx, cy), biteRadius(ctx, r)),
      lens: part([circle(p(cx, cy), s(r)), line(p(rim + 0.2, rim + 0.2), p(LENS.tip, LENS.tip))]),
    };
  },
});
