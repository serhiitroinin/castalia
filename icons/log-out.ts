import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { doorway } from './log-in.ts';

/**
 * Log out: log-in's doorway turned to the left edge, with arrow-right's arrow starting inside it and
 * leaving through the open side. No solid.
 */
export default defineIcon({
  id: 'log-out',
  tier: 'lean',
  glyph: true,
  tags: ['logout', 'sign out', 'exit', 'leave', 'quit', 'door'],
  category: 'navigation',
  parts: (ctx) => ({
    door: part([doorway(ctx, 'left')]),
    arrow: part(arrowBetween(ctx, [8, 12], [21, 12])),
  }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
