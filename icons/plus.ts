import { defineIcon, line, part } from '@castalia/dsl';
import { turn } from './_motion.ts';

/**
 * Two equal arms, 15 long: the length of arrow-right's shaft, with the same round ends. The base
 * mark that circle-plus and the plus badge reuse. A bare glyph: no solid. Motion: the vertical arm
 * turns down onto the horizontal one, the morph hint towards minus.
 */
export default defineIcon({
  id: 'plus',
  tier: 'lean',
  glyph: true,
  tags: ['add', 'new', 'create', 'insert', 'increase', 'math'],
  category: 'actions',
  parts: ({ p }) => ({
    horizontal: line(p(4.5, 12), p(19.5, 12)),
    vertical: part([line(p(12, 4.5), p(12, 19.5))], { origin: p(12, 12) }),
  }),
  motion: { recipes: [turn('vertical', 90, 'state', 'to-minus')] },
});
