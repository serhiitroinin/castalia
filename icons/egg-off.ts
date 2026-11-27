import { defineIcon, line, part, path, transformPath, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './_cut.ts';
import { EGG } from './egg.ts';


/**
 * Egg-off: egg.ts's oval, tipped 25° to the right, crossed by the `off` slash (full diagonal, the line of
 * `badge('off')`), the egg cut back the badge gap clear of it (`clearOf`, as droplet-off). Upright, egg + slash is
 * the same drawing every set has (L1 near-copy); the tilt makes it ours. egg's highlight is left out: it sits
 * against the slash. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'egg-off',
  tier: 'standard',
  tags: ['no eggs', 'egg free', 'allergy', 'vegan', 'disabled', 'slash'],
  category: 'food',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const T = (d: string): string => transformPath(d, { scale: s(1), rotate: 25, about: [12, 12] });
    const egg: Element[] = [path(T(EGG))];
    return {
      egg: part(clearOf(ctx, egg, [slash]), { origin: p(12, 21.25) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
