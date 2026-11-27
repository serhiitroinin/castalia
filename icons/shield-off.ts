import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/**
 * Shield-off: the plain shield crossed by the `off` slash (full diagonal, the line of `badge('off')`), cut back
 * around it with the badge gap (`clearOf`, as bell-off). Solid: the shield fills, the slash is drawn over it
 * with a heavy (2×) knock, as bell-off.
 */
export default defineIcon({
  id: 'shield-off',
  tier: 'standard',
  tags: ['security', 'unprotected', 'disabled', 'insecure', 'unsafe', 'slash'],
  category: 'security',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const origin = p(12, SHIELD_MARK_Y);
    if (solid) {
      return {
        shield: part([shieldOutline(ctx, { fill: true })], { origin }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    return {
      shield: part(clearOf(ctx, [shieldOutline(ctx)], [slash]), { origin }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
