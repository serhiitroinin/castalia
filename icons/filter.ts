import { defineIcon, polygon } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** Funnel (not a container: corner-tr would mitre its acute mouth): wide mouth on the 5.25 pixel row (lowered from the keyline so the top-heavy mass centres), stem on two pixel columns (9.75 / 14.25). Hover: a small tip. */
export default defineIcon({
  id: 'filter',
  tier: 'lean',
  tags: ['funnel', 'sort', 'refine', 'narrow'],
  category: 'actions',
  solid: true,
  parts: ({ p, r }) => ({
    funnel: polygon(
        [
          [...p(3.75, 5.25), r.detail],
          [...p(20.25, 5.25), r.detail],
          [...p(14.25, 12), r.detail],
          [...p(14.25, 18.75), r.detail],
          [...p(9.75, 20.25), r.detail],
          [...p(9.75, 12), r.detail],
        ],
      { fill: true },
    ),
  }),
  motion: { recipes: [wiggle('funnel')] },
});
