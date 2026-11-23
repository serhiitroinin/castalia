import { defineIcon, part, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/** Check: short leg into a long rising stroke. State: the mark writes itself. */
export default defineIcon({
  id: 'check',
  tier: 'lean',
  glyph: true,
  tags: ['done', 'ok', 'confirm', 'success', 'tick', 'complete'],
  category: 'actions',
  parts: ({ p }) => ({
    mark: part(polyline([p(3.75, 11.25), p(9, 16.5), p(19.5, 6)], { direction: 'as-authored' })),
  }),
  motion: { recipes: [drawOn(['mark'], 'state', 'tick')] },
});
