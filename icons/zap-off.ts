import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { zapShape } from './zap.ts';

/**
 * Zap-off: zap's bolt crossed by the `off` slash (full diagonal, as bell-off). Outline: the bolt is cut back
 * the badge gap clear of the slash (`clearOf`). Solid: the bolt fills, the slash drawn over it with a heavy
 * knock. Motion: the slash draws on when the state turns off.
 */
export default defineIcon({
  id: 'zap-off',
  tier: 'standard',
  tags: ['power off', 'no power', 'outage', 'lightning', 'disabled', 'slash'],
  category: 'weather',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    if (solid) {
      return {
        bolt: part([zapShape(ctx, { fill: true })], { origin: p(12, 12) }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    // Pieces of the bolt shorter than three strokes (the notch tips the slash isolates) would read as specks: drop them.
    const kept = clearOf(ctx, [zapShape(ctx)], [slash]).flatMap((el): Element[] => {
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 3 * stroke);
      return sps.length ? [path(G.subpathsToD(sps))] : [];
    });
    return {
      bolt: part(kept, { origin: p(12, 12) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
