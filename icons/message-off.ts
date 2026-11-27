import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { bubble } from './message.ts';

/**
 * Message-off: message's bubble crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * bell-off. The bubble is cut back around the slash with the badge gap (`clearOf`): once through the top-left
 * corner, once through the bottom edge near the right corner, leaving the right side and the tail side as two
 * long pieces. Solid: the bubble fills, the slash is drawn over it with a heavy (2×) knock.
 */
export default defineIcon({
  id: 'message-off',
  tier: 'standard',
  tags: ['chat', 'comment', 'disabled', 'muted', 'no comments', 'slash'],
  category: 'communication',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const shape = bubble(ctx);
    if (solid) {
      return {
        bubble: part([shape], { origin: p(12, 12) }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    return {
      bubble: part(clearOf(ctx, [shape], [slash]) as Element[], { origin: p(12, 12) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
