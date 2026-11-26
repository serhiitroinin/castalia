import { defineIcon, part } from '@castalia/dsl';
import { gripGrid } from './grip.ts';

/** Grip-horizontal: grip.ts's small dots, 2 rows × 3, a handle lying across. Glyph, no solid. */
export default defineIcon({
  id: 'grip-horizontal',
  tier: 'lean',
  glyph: true,
  tags: ['drag', 'handle', 'grab', 'reorder', 'move', 'grabber'],
  category: 'navigation',
  parts: (ctx) => ({ grip: part(gripGrid(ctx, 3, 2), { origin: ctx.p(12, 12) }) }),
});
