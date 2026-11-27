import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { cardBody } from './credit-card.ts';

/**
 * Credit-card-off: credit-card crossed by the `off` slash (full diagonal, the line of `badge('off')`, as bell-off).
 * The card's body, stripe and number are cut back around the slash with the badge gap (camera's `clearOf`). No
 * solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'credit-card-off',
  tier: 'standard',
  tags: ['card declined', 'payment failed', 'blocked', 'disabled', 'no card', 'slash'],
  category: 'finance',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      card: part(clearOf(ctx, cardBody(ctx), [slash])),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
