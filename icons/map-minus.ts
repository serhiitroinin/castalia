import { defineIcon, part } from '@castalia/dsl';
import { BADGE_C, badgeGap, cornerGlyph } from './_badge.ts';
import { pop } from './_motion.ts';
import { cutBack } from './mail-open.ts';
import { mapElements } from './map.ts';

/**
 * Map-minus: map's folded sheet with `_badge`'s corner minus, the sheet's lower right (corner and the end of the
 * second fold) cut back around it with the badge gap (mail-open's `cutBack`, stubs dropped). No solid.
 * Motion: the badge pops in.
 */
export default defineIcon({
  id: 'map-minus',
  tier: 'rich',
  tags: ['atlas', 'remove map', 'travel', 'directions', 'offline map', 'minus'],
  category: 'maps',
  parts: (ctx) => {
    const { p } = ctx;
    const glyph = cornerGlyph(ctx, 'minus');
    const gap = badgeGap(ctx);
    return {
      map: part(cutBack(ctx, mapElements(ctx), glyph, gap), { origin: p(12, 12) }),
      badge: part(glyph, { origin: p(...BADGE_C) }),
    };
  },
  motion: { recipes: [pop(['badge'], 'state', 'minus')] },
});
