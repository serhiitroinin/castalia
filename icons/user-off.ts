import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { figure, type Place } from './user-plus.ts';

/** user.ts's person at 0.9, half a unit below centre: the slash runs on past it at both ends. */
const PLACE: Place = { c: [12, 12.5], f: 0.9 };

/**
 * User-off: user's person at 0.9, half a unit low, crossed by the `off` slash (full diagonal, as cloud-off). Head
 * and shoulders are cut back around the slash with the badge gap (camera's `clearOf`). A disabled or blocked
 * account. Solid: head and closed shoulders fill and the slash is drawn over a heavy (2×) knock, as cloud-off.
 */
export default defineIcon({
  id: 'user-off',
  tier: 'standard',
  tags: ['person', 'disabled', 'blocked', 'inactive', 'account', 'slash'],
  category: 'people',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const o = { origin: p(...PLACE.c) };
    if (solid) {
      return {
        person: part(figure(ctx, PLACE, { fill: true, closed: true }), o),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    return { person: part(clearOf(ctx, figure(ctx, PLACE), [slash]), o), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
