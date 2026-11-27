import { defineIcon, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { beerElements } from './beer.ts';
import { clearOf } from './camera.ts';
import { is16 } from './server.ts';

/**
 * Beer-off: beer.ts crossed by the `off` slash (full diagonal, the line of `badge('off')`); mug, foam and handle
 * cut back the badge gap clear of it (`clearOf`, as droplet-off). The glass ribs are left out: the slash would
 * chop them into crumbs. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'beer-off',
  tier: 'rich',
  tags: ['no alcohol', 'sober', 'alcohol free', 'drink', 'bar', 'disabled', 'slash'],
  category: 'food',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const { foam, glass, handle } = beerElements(ctx, false);
    const gap = grid.badge.gap + (is16(ctx) ? 0.75 : 0); // 16px snapping eats the plain badge gap
    const cut = (els: Element[]) => clearOf(ctx, els, [slash], gap);
    // One outline: foam, wall stub and handle meet end to end, so they read (and lint) as a single mug stroke.
    const mug = path(
      cut([...foam, ...glass, ...handle])
        .map((el) => (el.kind === 'path' ? el.d : ''))
        .join(''),
    );
    return {
      beer: part([mug], { origin: p(12, 12) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
