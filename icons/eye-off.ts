import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { eyeParts } from './eye.ts';

/**
 * Eye-off: the eye exactly as drawn, crossed by the `off` slash (full diagonal, top left to bottom
 * right, same line as `badge('off')`). The slash is the only addition, so the pair morphs by drawing it on.
 *
 * Outline: the lids are cut back around the slash with the badge gap (1.5), as the badge knockout
 * would. The iris is only trimmed where the slash covers it (gap 0): with the badge gap the slash
 * erases the whole iris at 16 and 20 (r 2.5 / 3.25 is inside the knockout reach) and the icon reads as
 * a slashed oval, not an eye.
 * Solid: knockouts can't cut filled shapes yet, so the slash is drawn over the fill with a heavy
 * (2×) knock on the same line, clearing half a stroke either side.
 */
export default defineIcon({
  id: 'eye-off',
  tier: 'standard',
  tags: ['hide', 'hidden', 'invisible', 'visibility', 'slash', 'conceal'],
  category: 'actions',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const eye = eyeParts(ctx);
    const slash = line([a, a], [b, b]);
    if (solid) {
      return { ...eye, slash: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]) };
    }
    // Distance from the slash's centreline (x = y).
    const off = (q: Vec): number => Math.abs(q[0] - q[1]) / Math.SQRT2;
    const cut = (el: Element, gap: number): Element => {
      const sps = elementGeometry(el, grid).flatMap((sp) => {
        const iv = G.insideIntervals(sp, (q) => off(q) < gap + stroke);
        return iv.length ? G.removeIntervals(sp, iv) : [sp];
      });
      return path(G.subpathsToD(sps));
    };
    return {
      lid: part([cut(eye.lid.elements[0] as Element, grid.badge.gap)], { origin: p(12, 12) }),
      iris: part([cut(eye.iris.elements[0] as Element, 0)], { origin: p(12, 12) }),
      slash: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['slash'], 'state', 'hide')] },
});
