import { defineIcon, part } from '@castalia/dsl';
import { buildingElements } from './building.ts';
import { MAIL_BADGE_C, cutBack, mailBadgeGlyph } from './mail-open.ts';

/** Door shift by stroke (UI units): 1.5 left at 24; at 16 and 20 the door is left out (it
 * cannot move clear of the badge and keep its jamb's ink gap to the wall). */
const DOOR_SHIFT = (k: number): number | false => (k > 1.6 ? false : -1.5);

/**
 * Building-check: building with the set's check badge at the bottom right (shopping-bag-check's), the block,
 * ground line and windows cut back
 * (the door moved left as far as its jamb's gap to the wall allows, so the badge leaves it whole) with the badge gap (a stroke at 16, where that is wider). No solid.
 */
export default defineIcon({
  id: 'building-check',
  tier: 'rich',
  tags: ['verified business', 'approved', 'office', 'company', 'confirmed', 'trusted'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const glyph = mailBadgeGlyph(ctx, 'check');
    const gap = Math.max(grid.badge.gap, stroke);
    return {
      building: part(cutBack(ctx, buildingElements(ctx, { door: DOOR_SHIFT(stroke / ctx.s(1)) }), glyph, gap)),
      badge: part(glyph, { origin: p(...MAIL_BADGE_C) }),
    };
  },
});
