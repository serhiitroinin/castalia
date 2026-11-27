import { defineIcon, part } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { PIN_BADGED, pinElements } from './map-pin-check.ts';
import { cutBack, mailBadgeGlyph, MAIL_BADGE_C } from './mail-open.ts';

/**
 * Map-pin-minus: map-pin-check's badged pin (0.95, a unit left) with mail-open's corner minus, the pin's lower
 * right cut back around it with the badge gap (mail-open's `cutBack`), as map-pin-check. No solid.
 * Motion: the badge pops in.
 */
export default defineIcon({
  id: 'map-pin-minus',
  tier: 'standard',
  tags: ['location', 'marker', 'remove place', 'waypoint', 'place', 'minus'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const glyph = mailBadgeGlyph(ctx, 'minus');
    const gap = Math.max(grid.badge.gap, stroke);
    return {
      pin: part(cutBack(ctx, pinElements(ctx, PIN_BADGED), glyph, gap), { origin: p(...PIN_BADGED.c) }),
      badge: part(glyph, { origin: p(...MAIL_BADGE_C) }),
    };
  },
  motion: { recipes: [pop(['badge'], 'state', 'minus')] },
});
