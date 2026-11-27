import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { GLOBE_C, globeParts } from './globe.ts';

/**
 * Globe-off: globe.ts crossed by the `off` slash (full diagonal, as bell-off). Outline: ring and grid cut back the
 * badge gap clear of the slash (camera's `clearOf`), pieces shorter than two strokes dropped. Solid: the disc fills
 * with its grid cut out, the slash drawn over it with a heavy (2×) knock, as bell-off. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'globe-off',
  tier: 'standard',
  tags: ['offline', 'no internet', 'disconnected', 'world', 'disabled', 'slash'],
  category: 'maps',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const globe = globeParts(ctx);
    if (solid) return { ...globe, off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]) };
    const cut = (els: readonly Element[]) =>
      clearOf(ctx, els, [slash]).flatMap((el): Element[] => {
        const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
        return sps.length ? [path(G.subpathsToD(sps))] : [];
      });
    return {
      ring: part(cut(globe.ring.elements as Element[]), { origin: p(...GLOBE_C) }),
      grid: part(cut(globe.grid.elements as Element[]), { origin: p(...GLOBE_C) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
