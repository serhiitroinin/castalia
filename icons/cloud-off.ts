import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { cloudHighlight, cloudShape } from './cloud.ts';

/**
 * Cloud-off: the cloud crossed by the `off` slash (full diagonal, as star-off). The cloud is cut back around the
 * slash with the badge gap (camera's `clearOf`); the highlight lies clear of it and stays. Solid: the cloud fills
 * and the slash is drawn over a heavy (2×) knock, as on star-off.
 */
export default defineIcon({
  id: 'cloud-off',
  tier: 'standard',
  tags: ['cloud', 'offline', 'disconnected', 'unavailable', 'no sync', 'slash'],
  category: 'weather',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const o = { origin: p(12, 12) };
    if (solid) {
      return {
        cloud: part([cloudShape(ctx, undefined, { fill: true }), cloudHighlight(ctx)], o),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    return {
      cloud: part(clearOf(ctx, [cloudShape(ctx), cloudHighlight(ctx)] as Element[], [slash]), o),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
