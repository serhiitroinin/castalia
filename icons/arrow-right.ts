import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Shaft plus a short open head (4.5 wings). A direction glyph: no solid.
 * Sits 1 unit left of centre so the head's mass doesn't pull the optical centre right.
 */
export default defineIcon({
  id: 'arrow-right',
  tier: 'lean',
  glyph: true,
  tags: ['next', 'forward', 'go', 'continue', 'direction'],
  category: 'navigation',
  parts: ({ p }) => ({
    arrow: part([line(p(3.5, 12), p(18.5, 12)), polyline([p(14.5, 7.5), p(19, 12), p(14.5, 16.5)])]),
  }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
