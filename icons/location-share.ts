import { defineIcon, part } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { SHARE_C, shareMark } from './folder-share.ts';
import { pinElements, type PinPlace } from './map-pin-check.ts';
import { cutBack } from './mail-open.ts';

/**
 * The pin at 0.75, further up and left than map-pin-check's badged pin: the share mark is taller than the plus
 * or check, and at 0.95 it would eat the pin's point. At 16 a touch larger (0.85), so its window stays open.
 */
const placeFor = (k: number): PinPlace => (k > 2 ? { c: [8.75, 9], f: 0.85 } : { c: [8.5, 8.75], f: 0.75 });

/**
 * Location-share: map-pin-check's map pin (0.75, moved up and left) with folder-share's share
 * mark (three joined nodes) as the corner badge, the pin cut back around it with the badge gap (1.5 at every
 * size, not a stroke at 16, so the pin keeps its point; mail-open's `cutBack`, stubs dropped). No solid. Motion: the mark pops in.
 */
export default defineIcon({
  id: 'location-share',
  tier: 'standard',
  tags: ['share location', 'send location', 'map pin', 'place', 'share', 'position'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const place = placeFor(stroke / s(1));
    const pin = pinElements(ctx, place);
    const mark = shareMark(ctx);
    return {
      pin: part(cutBack(ctx, pin, mark, grid.badge.gap), { origin: p(...place.c) }),
      badge: part(mark, { origin: p(...SHARE_C) }),
    };
  },
  motion: { recipes: [pop(['badge'], 'state', 'share')] },
});
