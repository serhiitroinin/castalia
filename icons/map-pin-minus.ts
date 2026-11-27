import { defineIcon, part } from '@castalia/dsl';
import { BADGE_C, badgeGap, cornerGlyph } from './_badge.ts';
import { pop } from './_motion.ts';
import { PIN_BADGED, pinElements } from './map-pin-check.ts';
import { cutBack } from './mail-open.ts';

/**
 * Map-pin-minus: map-pin-check's badged pin (0.95, a unit left) with `_badge`'s corner minus, the pin's lower
 * right cut back around it with the badge gap (mail-open's `cutBack`), as map-pin-check. No solid.
 * Motion: the badge pops in.
 */
export default defineIcon({
  id: 'map-pin-minus',
  tier: 'standard',
  tags: ['location', 'marker', 'remove place', 'waypoint', 'place', 'minus'],
  category: 'maps',
  parts: (ctx) => {
    const { p } = ctx;
    const glyph = cornerGlyph(ctx, 'minus');
    const gap = badgeGap(ctx);
    return {
      pin: part(cutBack(ctx, pinElements(ctx, PIN_BADGED), glyph, gap), { origin: p(...PIN_BADGED.c) }),
      badge: part(glyph, { origin: p(...BADGE_C) }),
    };
  },
  motion: { recipes: [pop(['badge'], 'state', 'minus')] },
});
