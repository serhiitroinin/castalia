import { circle, defineIcon, dot, elementGeometry, geometry as G, line, part, path, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { is16, MONITOR, monitorGeom } from './monitor.ts';

/**
 * The pair (UI units, centrelines). The monitor is monitor.ts's (top, left wall, reach, floor), its screen
 * 1.5 narrower on the right (2.75–19.75) with the neck and a 6-wide foot centred under it. The speaker is a
 * small cabinet (reach 2) in front of the screen's lower right, clear of the neck and above the foot; the
 * screen is cut back around it with the badge gap. The cabinet narrows as the stroke grows so the neck
 * keeps its gap: left wall 14.25 at 24, 14.75 at 20. At 16 a dot needs a 7.5-wide cabinet (13.875–21.375
 * snapped) for a pixel each side, so the screen narrows to 16.75 (the stand follows it) and the cabinet
 * sits at 9–17, clear of the foot.
 */
const FOOT = 3;
const CAB = { r: 21.25, reach: 2 } as const;

/** Per-size layout: the screen's right wall `sr` and the cabinet's left wall, top and floor. */
function layout(ctx: Ctx) {
  const { stroke, s } = ctx;
  if (is16(ctx)) return { sr: 16.75, l: 13.875, t: 9, b: 17 };
  return { sr: 19.75, l: stroke / s(1) > 1.6 ? 14.75 : 14.25, t: 7.5, b: 18 };
}

/**
 * The drivers: a woofer cone low in the cabinet and a tweeter dot above it. At 24 the cone is a ring
 * (r 1.5); at 20 the ring would touch the walls, so it is a solid cone (dot r 1.5); at 16 one dot,
 * on the snapped cabinet's centre (a pixel clear of each wall).
 */
function drivers(ctx: Ctx, { l, t, b }: { l: number; t: number; b: number }): Element[] {
  const { p, s, stroke } = ctx;
  const cx = (l + CAB.r) / 2;
  const cy = b - 3.5;
  if (is16(ctx)) return [dot(p((l + 21.375) / 2, b - 3.75))];
  const tweeter = dot(p(cx, t + 2.75));
  if (stroke / s(1) > 1.6) return [dot(p(cx, cy), s(1.5)), tweeter];
  return [circle(p(cx, cy), s(1.5)), tweeter];
}

/** Drops the crumbs the cut leaves (subpaths shorter than 2 units, as folder-off does) and any run left inside the cabinet. */
function dropScraps(ctx: Ctx, els: readonly Element[], { l, t, b }: { l: number; t: number; b: number }): Element[] {
  const { grid, s, p } = ctx;
  const [x0, y0] = p(l, t);
  const [x1, y1] = p(CAB.r, b);
  const hidden = (sp: G.Subpath): boolean => {
    const [x, y] = G.subpathPointAt(sp, G.subpathLength(sp) / 2);
    return x > x0 && x < x1 && y > y0 && y < y1;
  };
  return els.flatMap((el): Element[] => {
    if (el.kind === 'dot') return [el];
    const sps = elementGeometry(el, grid);
    const kept = sps.filter((sp) => G.subpathLength(sp) >= s(2) && !hidden(sp));
    if (kept.length === sps.length) return [el];
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/**
 * Monitor-speaker: a desktop monitor with a small speaker cabinet (a cone and a tweeter) in front of its
 * lower right. No solid.
 */
export default defineIcon({
  id: 'monitor-speaker',
  tier: 'rich',
  tags: ['display', 'audio', 'sound', 'computer', 'desktop', 'output'],
  category: 'devices',
  parts: (ctx: Ctx) => {
    const { p, s, grid } = ctx;
    const { l, t, reach } = MONITOR;
    const { b, footY } = monitorGeom(ctx);
    const cab = layout(ctx);
    const mid = (l + cab.sr) / 2;
    const cabinet = roundedRect(...p(cab.l, cab.t), s(CAB.r - cab.l), s(cab.b - cab.t), s(CAB.reach));
    const monitor = [
      roundedRect(...p(l, t), s(cab.sr - l), s(b - t), s(reach)),
      line(p(mid, b), p(mid, footY)),
      line(p(mid - FOOT, footY), p(mid + FOOT, footY)),
    ];
    return {
      monitor: part(dropScraps(ctx, clearOf(ctx, monitor, [cabinet], grid.badge.gap), cab)),
      speaker: part([cabinet, ...drivers(ctx, cab)]),
    };
  },
});
