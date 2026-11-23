import { defineIcon, part, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Play: rounded triangle; flat side on a pixel column, mass slightly right of centre so it sits optically. Morphs with `pause`. */
export default defineIcon({
  id: 'play',
  tier: 'lean',
  tags: ['start', 'run', 'media', 'video', 'resume'],
  category: 'media',
  solid: true,
  parts: ({ p, r }) => ({
    triangle: part(
      polygon(
        [
          [...p(5.25, 2.875), r.inner],
          [...p(21.125, 12), r.inner],
          [...p(5.25, 21.125), r.inner],
        ],
        { fill: true },
      ),
    ),
  }),
  motion: { recipes: [pop(['triangle'])] },
});
