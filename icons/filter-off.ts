import { defineIcon, line, part } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { funnel } from './filter-plus.ts';

/**
 * Filter-off: filter's funnel crossed by bell-off's `off` slash (full diagonal, top left to bottom right), the
 * funnel cut back around it with the badge gap (`clearOf`): the slash clips the mouth's left corner and the
 * spout. No solid.
 */
export default defineIcon({
  id: 'filter-off',
  tier: 'lean',
  tags: ['funnel', 'filter disabled', 'no filter', 'unfiltered', 'clear filter', 'slash'],
  category: 'actions',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      funnel: part(clearOf(ctx, [funnel(ctx)], [slash]), { origin: p(12, 12) }),
      off: part([slash]),
    };
  },
});
