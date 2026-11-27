import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { calHeader, calPage, calRings, dropScraps } from './calendar-check.ts';

/**
 * Calendar-off: the calendar (no dates) crossed by the `off` slash (the line of `badge('off')`, as bell-off). Outline:
 * page, header and rings cut back around the slash with the badge gap (a stroke at 16), scraps dropped
 * (under 3.5 units of page and header, 2.5 of ring: the left ring and the header's left stub go under it). Solid: the
 * filled calendar (header cut out) with the slash drawn over it and a heavy (2×) knock, as bell-off.
 */
export default defineIcon({
  id: 'calendar-off',
  tier: 'standard',
  tags: ['date', 'event', 'unavailable', 'disabled', 'no events', 'slash'],
  category: 'time',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    if (solid) {
      return {
        page: part([calPage(ctx), calHeader(ctx)], { origin: p(12, 12) }),
        rings: part([calRings(ctx)]),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    const cut = (els: Parameters<typeof clearOf>[1], min: number) =>
      dropScraps(ctx, clearOf(ctx, els, [slash], Math.max(grid.badge.gap, stroke)), min);
    return {
      page: part(cut([calPage(ctx, {}), calHeader(ctx)], 3.5), { origin: p(12, 12) }),
      rings: part(cut([calRings(ctx)], 2.5)),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
