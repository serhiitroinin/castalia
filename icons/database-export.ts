import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { cylinder, is16 } from './database.ts';
import { cutBack } from './mail-open.ts';

/**
 * The arrow (UI units): through the bottom disc at the badge's height, from under the cylinder's middle out past
 * the right wall to the live area's edge, wings 3 (2.75 at 16). A full-width arrow through the middle disc
 * would cut both bands away and leave a bare can.
 */
const EXPORT = { y: 18.75, tail: 13.5, tip: 21.75 } as const;

/**
 * Database-export: an arrow leaving the cylinder to the right (as file-export), low, where the corner badges
 * sit; the cylinder is cut back around it with the badge gap (a stroke at 16), stubs dropped, so the lid and
 * both bands stay. Direction glyph: no solid.
 */
export default defineIcon({
  id: 'database-export',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'export', 'dump', 'arrow'],
  category: 'dev',
  parts: (ctx) => {
    const arrow = arrowBetween(ctx, [EXPORT.tail, EXPORT.y], [EXPORT.tip, EXPORT.y], is16(ctx) ? 2.75 : 3);
    const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
    return {
      database: part(cutBack(ctx, cylinder(ctx), arrow, gap), { origin: ctx.p(12, 12) }),
      arrow: part(arrow),
    };
  },
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
