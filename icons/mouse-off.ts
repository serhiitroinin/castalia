import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { mouseParts } from './mouse.ts';

/** `els` cut back round `guard` with `gap`, scraps shorter than a stroke dropped (as wifi-off). */
function cut(ctx: Ctx, els: readonly Element[], guard: readonly Element[], gap: number): Element[] {
  return clearOf(ctx, els, guard, gap).flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const kept = elementGeometry(el, ctx.grid).filter((sp) => G.subpathLength(sp) >= ctx.stroke);
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/**
 * Mouse off: the mouse exactly as drawn, crossed by the `off` slash (full diagonal, the same line as
 * `badge('off')`). As on bell-off, body, bar and seam are cut back round the slash with the badge gap (1.5);
 * scraps shorter than a stroke are dropped (the bar's short left end), so the right button and the seam stay.
 */
export default defineIcon({
  id: 'mouse-off',
  tier: 'standard',
  tags: ['mouse', 'disabled', 'no input', 'disconnected', 'slash', 'device'],
  category: 'devices',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const mouse = mouseParts(ctx);
    return {
      body: part(cut(ctx, mouse.body.elements as Element[], [slash], grid.badge.gap)),
      buttons: part(cut(ctx, mouse.buttons.elements as Element[], [slash], grid.badge.gap), {
        origin: mouse.buttons.origin ?? p(12, 10),
      }),
      off: part([slash]),
    };
  },
});
