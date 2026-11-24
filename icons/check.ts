import { defineIcon, part, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Check: short leg into a long rising stroke, both on 45° pixel diagonals so every end lands on a
 * 16px pixel centre. The short leg runs a pixel longer so the mark sits optically centred. State: the mark writes itself.
 */
export default defineIcon({
  id: 'check',
  tier: 'lean',
  glyph: true,
  tags: ['done', 'ok', 'confirm', 'success', 'tick', 'complete'],
  category: 'actions',
  parts: ({ p }) => ({
    mark: part(polyline([p(3, 10.5), p(9.75, 17.25), p(20.25, 6.75)], { direction: 'as-authored' })),
  }),
  motion: { recipes: [drawOn(['mark'], 'state', 'tick')] },
});
