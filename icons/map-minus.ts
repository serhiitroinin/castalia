import { defineIcon, part } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { cutBack, mailBadgeGlyph, MAIL_BADGE_C } from './mail-open.ts';
import { mapElements } from './map.ts';

/**
 * Map-minus: map's folded sheet with mail-open's corner minus, the sheet's lower right (corner and the end of the
 * second fold) cut back around it with the badge gap (mail-open's `cutBack`, stubs dropped). No solid.
 * Motion: the badge pops in.
 */
export default defineIcon({
  id: 'map-minus',
  tier: 'rich',
  tags: ['atlas', 'remove map', 'travel', 'directions', 'offline map', 'minus'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const glyph = mailBadgeGlyph(ctx, 'minus');
    const gap = Math.max(grid.badge.gap, stroke);
    return {
      map: part(cutBack(ctx, mapElements(ctx), glyph, gap), { origin: p(12, 12) }),
      badge: part(glyph, { origin: p(...MAIL_BADGE_C) }),
    };
  },
  motion: { recipes: [pop(['badge'], 'state', 'minus')] },
});
