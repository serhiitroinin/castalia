import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { powerBar, powerRing } from './power.ts';

/** `els` cut back round `guard` with the badge gap, scraps shorter than a stroke dropped (as mouse-off). */
function cut(ctx: Ctx, els: readonly Element[], guard: readonly Element[]): Element[] {
  return clearOf(ctx, els, guard).flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const kept = elementGeometry(el, ctx.grid).filter((sp) => G.subpathLength(sp) >= ctx.stroke);
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/**
 * Power-off: power.ts's symbol crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * camera-off. Ring and bar are cut back around the slash with the badge gap (1.5), so the bar shortens to
 * its upper half. No solid.
 */
export default defineIcon({
  id: 'power-off',
  tier: 'standard',
  tags: ['power', 'disabled', 'shutdown', 'turned off', 'unavailable', 'slash'],
  category: 'devices',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      ring: part(cut(ctx, [powerRing(ctx)], [slash])),
      bar: part(cut(ctx, [powerBar(ctx)], [slash])),
      off: part([slash]),
    };
  },
});
