import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { handset } from './phone.ts';

/** Pieces of the cut handset shorter than this (UI units) are dropped: crumbs, not cups. */
const CRUMB = 2;

/**
 * Phone-off: phone's handset crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * bell-off and mail-off. The slash runs along the handset's length, through both cups, and the handset is
 * cut back around it with the badge gap (camera's `clearOf`, as bell-off): the back and the inner edge stay
 * long, each cup keeps its end cap. Solid: the handset fills, the slash drawn over it with a heavy (2×)
 * knock, as bell-off.
 */
export default defineIcon({
  id: 'phone-off',
  tier: 'standard',
  tags: ['call', 'telephone', 'disabled', 'hang up', 'unavailable', 'slash'],
  category: 'communication',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const origin = { origin: p(12, 12) };
    if (solid) {
      return {
        handset: part([handset(ctx, { fill: true }, true)], origin),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    const cut = clearOf(ctx, [handset(ctx, {}, true)], [slash]).flatMap((el): Element[] => {
      if (el.kind !== 'path') return [el];
      const kept = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= s(CRUMB));
      return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
    });
    return { handset: part(cut, origin), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
