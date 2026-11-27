import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { cutBack, envelopeBody, envelopeFlap } from './mail-open.ts';

/**
 * Mail-off: mail's envelope crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * bell-off. The slash runs over the envelope, which is cut back around it with the badge gap (mail-open's `cutBack`):
 * through the body's upper-left and lower-right corners and the flap's right arm by its vertex. Solid: the
 * envelope fills, flap knocked out, the slash drawn over it with a heavy (2×) knock, as bell-off.
 */
export default defineIcon({
  id: 'mail-off',
  tier: 'standard',
  tags: ['email', 'envelope', 'disabled', 'blocked', 'unsubscribe', 'slash'],
  category: 'communication',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    if (solid) {
      return {
        envelope: part([envelopeBody(ctx, { fill: true }), envelopeFlap(ctx)], { origin: p(12, 12) }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    const gap = Math.max(grid.badge.gap, stroke);
    const env: Element[] = cutBack(ctx, [envelopeBody(ctx), envelopeFlap(ctx, {})], [slash], gap);
    return { envelope: part(env, { origin: p(12, 12) }), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
