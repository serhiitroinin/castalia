import { defineIcon, part } from '@castalia/dsl';
import { dropShape } from './droplet.ts';

/**
 * Droplets: two of droplet's drops, a large one low left and a small one high right, apart (no overlap, so the
 * solid needs no cut). Solid: both fill.
 */
export default defineIcon({
  id: 'droplets',
  tier: 'standard',
  tags: ['water', 'drops', 'liquid', 'humidity', 'moisture', 'wet'],
  category: 'weather',
  solid: true,
  parts: (ctx) => ({
    large: part([dropShape(ctx, [8.5, 15.75], 5, 6.5, ctx.solid)], { origin: ctx.p(8.5, 15.75) }),
    small: part([dropShape(ctx, [17.25, 9.25], 3, 3.5, ctx.solid)], { origin: ctx.p(17.25, 9.25) }),
  }),
});
