import { defineIcon, elementGeometry, geometry as G, line, part, path } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { CANDY, candyElements } from './candy.ts';

/**
 * Candy-off: candy.ts crossed by the `off` slash (full diagonal, the line of `badge('off')`). The slash runs square
 * across the sweet's long axis, right through its round middle; cutting the sweet there would leave only the two
 * wrapper bows. So, as on mic-off, the sweet stays whole and the slash passes behind it, cut back the badge gap
 * clear of the middle's ink. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'candy-off',
  tier: 'standard',
  tags: ['sugar free', 'no sweets', 'sweet', 'diet', 'disabled', 'slash'],
  category: 'food',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const c = p(12, 12);
    const r = s(CANDY.r) + stroke + grid.badge.gap * s(1);
    const pieces = elementGeometry(line([a, a], [b, b]), grid).flatMap((sp) => {
      const iv = G.insideIntervals(sp, (q) => G.dist(q, c) < r);
      return iv.length ? G.removeIntervals(sp, iv) : [sp];
    });
    return {
      candy: part(candyElements(ctx), { origin: c }),
      off: part(pieces.map((sp) => path(G.subpathsToD([sp])))),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
