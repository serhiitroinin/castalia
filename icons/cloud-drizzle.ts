import { defineIcon } from '@castalia/dsl';
import { fallingFrom, strokeK } from './cloud.ts';
import { COLS, colFloor, drop } from './cloud-rain.ts';

/**
 * Cloud-drizzle: cloud-rain with each stroke broken into two short dashes, on the same columns and stagger, so
 * the fall reads light.
 */
export default defineIcon({
  id: 'cloud-drizzle',
  tier: 'standard',
  tags: ['weather', 'drizzle', 'light rain', 'mist', 'showers', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const k = strokeK(ctx);
    const d = k > 2 ? 0.75 : k > 1.6 ? 1.25 : 1.25;
    const gap = 2 * k;
    return fallingFrom(
      ctx,
      COLS.flatMap((x, i) => {
        const y = colFloor(ctx, i);
        return [drop(x, y - 2 * d - gap, y - d - gap), drop(x, y - d, y)];
      }),
    );
  },
});
