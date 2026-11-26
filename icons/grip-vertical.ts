import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { gripGrid } from './grip.ts';

/**
 * Grip-vertical: grip.ts's small dots, 3 rows × 2, the reorder handle beside a list row. Glyph, no solid.
 * Motion: on hover the handle lifts a touch, as if picked up.
 */
export default defineIcon({
  id: 'grip-vertical',
  tier: 'lean',
  glyph: true,
  tags: ['drag', 'handle', 'grab', 'reorder', 'sortable', 'move'],
  category: 'navigation',
  parts: (ctx) => ({ grip: part(gripGrid(ctx, 2, 3, true), { origin: ctx.p(12, 12) }) }),
  motion: { recipes: [nudge('grip', [0, -1], 'hover', 'lift')] },
});
