import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { ROUND_BUBBLE, roundBubble } from './message-circle.ts';

/**
 * Message-circle-off: message-circle's round bubble crossed by message-off's full-diagonal `off` slash, the
 * bubble cut back around it with the badge gap (`clearOf`). Solid: the bubble fills, the slash is drawn over
 * it with a heavy (2×) knock.
 */
export default defineIcon({
  id: 'message-circle-off',
  tier: 'standard',
  tags: ['chat', 'comment', 'disabled', 'muted', 'no comments', 'slash'],
  category: 'communication',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const shape = roundBubble(ctx);
    const origin = p(...ROUND_BUBBLE.c);
    if (solid) {
      return {
        bubble: part([shape], { origin }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    return {
      bubble: part(clearOf(ctx, [shape], [slash]) as Element[], { origin }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
