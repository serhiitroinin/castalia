import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { routerAntennas, routerBox, routerDots } from './router.ts';

/** `els` cut back round `guard` with the badge gap, scraps shorter than two strokes dropped (as mouse-off). */
function cut(ctx: Ctx, els: readonly Element[], guard: readonly Element[]): Element[] {
  return clearOf(ctx, els, guard).flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const kept = elementGeometry(el, ctx.grid).filter((sp) => G.subpathLength(sp) >= 2 * ctx.stroke);
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/**
 * Router-off: router.ts's box crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * server-off. Box and antennas are cut back around the slash with the badge gap,
 * and the left antenna's stub above the slash is dropped; the lights, being dots,
 * drop out only where the slash covers them (gap 0). No solid.
 */
export default defineIcon({
  id: 'router-off',
  tier: 'rich',
  tags: ['router', 'offline', 'no internet', 'disconnected', 'network down', 'slash'],
  category: 'devices',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      box: part(cut(ctx, [routerBox(ctx)], [slash])),
      antennas: part(cut(ctx, routerAntennas(ctx), [slash])),
      lights: part(clearOf(ctx, routerDots(ctx), [slash], 0)),
      off: part([slash]),
    };
  },
});
