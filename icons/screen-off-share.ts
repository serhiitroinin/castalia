import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { is16, monitorScreen, monitorStand } from './monitor.ts';
import { shareArrow } from './screen-share.ts';

/** `els` cut back round `guard` with the badge gap, scraps shorter than a stroke dropped (as mouse-off). */
function cut(ctx: Ctx, els: readonly Element[], guard: readonly Element[], gap?: number): Element[] {
  return clearOf(ctx, els, guard, gap).flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const kept = elementGeometry(el, ctx.grid).filter((sp) => G.subpathLength(sp) >= ctx.stroke);
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/**
 * Screen-off-share: screen-share exactly as drawn, crossed by the `off` slash (full diagonal, the line of
 * `badge('off')`), as camera-off. Screen and stand are cut back around the slash with the badge gap;
 * the arrow sits on the diagonal, so (as camera-off's lens) it is trimmed only where the slash covers it (gap 0).
 * At 16 the arrow is dropped: its right wing runs parallel to the slash a stroke too close, and with the full
 * gap nothing of it survives. No solid.
 */
export default defineIcon({
  id: 'screen-off-share',
  tier: 'standard',
  tags: ['stop sharing', 'screen share', 'monitor', 'disabled', 'present', 'slash'],
  category: 'devices',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      screen: part(cut(ctx, [monitorScreen(ctx)], [slash])),
      stand: part(cut(ctx, monitorStand(ctx), [slash])),
      ...(is16(ctx) ? {} : { arrow: part(cut(ctx, shareArrow(ctx), [slash], 0)) }),
      off: part([slash]),
    };
  },
});
