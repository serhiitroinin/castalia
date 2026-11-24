import { defineIcon, part, roundedRect } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Pause: two bars, 4.5 wide (three pixels at 16px), drawn in towards the centre with a 4.5 gap so they
 * read as one pause mark rather than two loose boxes; all edges on the 16px grid. Morphs with `play`.
 */
export default defineIcon({
  id: 'pause',
  tier: 'lean',
  glyph: true,
  tags: ['stop', 'hold', 'media', 'video'],
  category: 'media',
  solid: true,
  parts: ({ s, r }) => ({
    left: part(roundedRect(s(5.25), s(3.75), s(4.5), s(16.5), r.detail, { fill: true })),
    right: part(roundedRect(s(14.25), s(3.75), s(4.5), s(16.5), r.detail, { fill: true })),
  }),
  motion: { recipes: [pop(['left', 'right'], 'state', 'pop', 40)] },
});
