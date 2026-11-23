import { defineIcon, part, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/** Check: short leg into a long rising stroke. State: the mark writes itself. */
export default defineIcon({
  id: 'check',
  tier: 'lean',
  tags: ['done', 'ok', 'confirm', 'success', 'tick', 'complete'],
  category: 'actions',
  parts: ({ p }) => ({
    mark: part(polyline([p(4.25, 12.75), p(9.5, 18), p(19.75, 6)], { direction: 'as-authored' })),
  }),
  motion: { recipes: [drawOn(['mark'], 'state', 'tick')] },
});
