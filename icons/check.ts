import { defineIcon, part, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Check: short leg into a long rising stroke (about 1 : 2.3, the classic tick), both on 45° pixel diagonals so
 * the joint and the squared end land on 16px pixel centres. The long stroke rises to 5.25 so the mark sits
 * a touch high, where a tick looks centred. State: the mark writes itself.
 */
export default defineIcon({
  id: 'check',
  tier: 'lean',
  glyph: true,
  tags: ['done', 'ok', 'confirm', 'success', 'tick', 'complete'],
  category: 'actions',
  parts: ({ p }) => ({
    mark: part(polyline([p(3, 12), p(8.25, 17.25), p(20.25, 5.25)], { direction: 'as-authored' })),
  }),
  motion: { recipes: [drawOn(['mark'], 'state', 'tick')] },
});
