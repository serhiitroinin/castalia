import { defineIcon, part, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Play: rounded triangle, flat side on a pixel column (5.25). The sides run at 1:2 (two pixels across per
 * pixel down at 16px) so they step cleanly; the base is as wide as it is tall (16.75, close to the pause
 * bars' 16.5) and the apex reaches the live edge, which puts the mass slightly right of centre so it sits
 * optically. Morphs with `pause`.
 */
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
          [...p(5.25, 3.625), r.detail],
          [...p(22, 12), r.detail],
          [...p(5.25, 20.375), r.detail],
        ],
        { fill: true },
      ),
    ),
  }),
  motion: { recipes: [pop(['triangle'])] },
});
