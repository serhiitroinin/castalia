import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { TEXT } from './align-left.ts';
import { clearOf } from './camera.ts';

/**
 * A reading lens (UI units, centrelines): search's ring and 45° handle scaled to r 4 about (15.75, 15.25), the
 * handle out to 21. Big enough to read as the subject, small enough to leave the top rows whole.
 */
const C = [15.75, 15.25] as const;
const R = 4;
const TIP = 21;

function lens({ p, s }: Ctx) {
  const rim = R * Math.SQRT1_2;
  return [circle(p(...C), s(R)), line(p(C[0] + rim + 0.2, C[1] + rim + 0.2), p(TIP, TIP - C[0] + C[1]))];
}

/**
 * Text-search: align-left's four rows (full and short alternating) with the lens over the lower right; the rows
 * give way around it with the badge gap (a stroke at 16). No solid.
 */
export default defineIcon({
  id: 'text-search',
  tier: 'standard',
  tags: ['find text', 'search', 'find in page', 'lookup', 'magnifier', 'text'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, grid, stroke } = ctx;
    const glass = lens(ctx);
    const rows = TEXT.ys.map((y, i) => line(p(TEXT.x0, y), p(i % 2 ? TEXT.x0 + TEXT.short : TEXT.x1, y)));
    return {
      lines: part(clearOf(ctx, rows, glass, Math.max(grid.badge.gap, stroke))),
      lens: part(glass),
    };
  },
});
