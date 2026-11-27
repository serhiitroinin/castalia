import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { canopyShape, handleShape, UMB } from './umbrella.ts';

/**
 * Umbrella-off: umbrella crossed by the `off` slash (full diagonal, as bell-off), canopy and handle cut back the
 * badge gap clear of it (`clearOf`); pieces shorter than two strokes are dropped. No solid. Motion: the slash
 * draws on when the state turns off.
 */
export default defineIcon({
  id: 'umbrella-off',
  tier: 'rich',
  tags: ['no rain', 'unprotected', 'uninsured', 'weather', 'disabled', 'slash'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const cut = (els: readonly Element[]) =>
      clearOf(ctx, els, [slash]).flatMap((el): Element[] => {
        const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
        return sps.length ? [path(G.subpathsToD(sps))] : [];
      });
    return {
      canopy: part(cut([canopyShape(ctx)]), { origin: p(UMB.c[0], UMB.c[1] - UMB.R) }),
      handle: part(cut([handleShape(ctx)]), { origin: p(...UMB.c) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
