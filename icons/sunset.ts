import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { horizonSun } from './sunrise.ts';

/** Sunset: sunrise with the arrow turned down, its head a stroke above the sun. Solid: the half disc fills. */
export default defineIcon({
  id: 'sunset',
  tier: 'standard',
  tags: ['dusk', 'evening', 'sun', 'horizon', 'nightfall', 'weather'],
  category: 'time',
  solid: true,
  parts: (ctx) => horizonSun(ctx, 'down'),
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
