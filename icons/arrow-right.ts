import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Shaft plus a short open head (4.5 wings). A direction glyph: no solid. */
export default defineIcon({
  id: 'arrow-right',
  tier: 'lean',
  glyph: true,
  tags: ['next', 'forward', 'go', 'continue', 'direction'],
  category: 'navigation',
  parts: ({ p }) => ({
    arrow: part([line(p(4.5, 12), p(19.5, 12)), polyline([p(15.5, 7.5), p(20, 12), p(15.5, 16.5)])]),
  }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
