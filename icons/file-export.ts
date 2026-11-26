import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { clearOf } from './camera.ts';
import { FILE, fileSheet, is16 } from './file-check.ts';

/** Arrow row (UI units): halfway between the fold's floor and the page's. */
const Y = (FILE.foldY + FILE.b) / 2;

/**
 * File-export: an arrow leaving the sheet to the right, from inside the page out past its right edge to
 * the live area's edge; the page is cut back around it with the badge gap (a stroke at 16). Direction glyph:
 * no solid.
 */
export default defineIcon({
  id: 'file-export',
  tier: 'standard',
  tags: ['document', 'export', 'output', 'send', 'save as', 'arrow'],
  category: 'files',
  parts: (ctx) => {
    const wing = is16(ctx) ? 3.25 : 3.5;
    const arrow = arrowBetween(ctx, [10, Y], [21.75, Y], wing);
    const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
    return {
      page: part(clearOf(ctx, fileSheet(ctx, { fill: false }), arrow, gap), { origin: ctx.p(12, 12) }),
      arrow: part(arrow),
    };
  },
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
