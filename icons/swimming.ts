import { defineIcon, part } from '@castalia/dsl';
import { figure16, head, limb } from './skateboarding.ts';
import { waveStack } from './waves.ts';

/**
 * Swimming: a swimmer doing the crawl above the water, the shared sports-figure head on the right and the recovering
 * arm arching over from the water behind it, with ripples below (waves' helper). Two rows of water from 20, one at
 * 16 where the second would crowd the arm (the figure and the row lift there to keep the ink centred). No solid.
 */
export default defineIcon({
  id: 'swimming',
  tier: 'standard',
  tags: ['swim', 'swimmer', 'water', 'pool', 'sport', 'crawl'],
  category: 'sports',
  parts: (ctx) => {
    const small = figure16(ctx);
    return {
      swimmer: part([
        head(ctx, small ? [17.75, 7.75] : [17.5, 9.5]),
        limb(ctx, small ? [[3.5, 11.75], [8.5, 5, true], [13.5, 11.75]] : [[3.5, 13.25], [8.5, 6.5, true], [13.5, 13.25]]),
      ]),
      water: part([
        small
          ? waveStack(ctx, { ys: [17.75], amp: 1.25, periods: 2 })
          : waveStack(ctx, { ys: [16.75, 21], amp: 1, periods: 2 }),
      ]),
    };
  },
});
