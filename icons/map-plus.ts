import { defineIcon, part } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { cutBack, mailBadgeGlyph, MAIL_BADGE_C } from './mail-open.ts';
import { mapElements } from './map.ts';

/**
 * Map-plus: map's folded sheet with mail-open's corner plus, the sheet's lower right (corner and the end of the
 * second fold) cut back around it with the badge gap (mail-open's `cutBack`, stubs dropped). No solid.
 * Motion: the badge pops in.
 */
export default defineIcon({
  id: 'map-plus',
  tier: 'rich',
  tags: ['atlas', 'add map', 'new map', 'travel', 'directions', 'plus'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const glyph = mailBadgeGlyph(ctx, 'plus');
    const gap = Math.max(grid.badge.gap, stroke);
    return {
      map: part(cutBack(ctx, mapElements(ctx), glyph, gap), { origin: p(12, 12) }),
      badge: part(glyph, { origin: p(...MAIL_BADGE_C) }),
    };
  },
  motion: { recipes: [pop(['badge'], 'state', 'plus')] },
});
