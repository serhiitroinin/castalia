import { defineIcon, part, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Play: rounded triangle; flat side on a pixel column, mass slightly right of centre so it sits optically. Morphs with `pause`. */
export default defineIcon({
  id: 'play',
  tier: 'lean',
  glyph: true,
  tags: ['start', 'run', 'media', 'video', 'resume'],
  category: 'media',
  solid: true,
  parts: ({ p, r }) => ({
    triangle: part(
      polygon(
        [
          [...p(5.25, 2.875), r.detail],
          [...p(21.125, 12), r.detail],
          [...p(5.25, 21.125), r.detail],
        ],
        { fill: true },
      ),
    ),
  }),
  motion: { recipes: [pop(['triangle'])] },
});
