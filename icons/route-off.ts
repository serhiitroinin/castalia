import { circle, defineIcon, elementGeometry, geometry as G, line, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { pinD, type PinPlace } from './map-pin-check.ts';

/**
 * route.ts's layout mirrored left to right (UI units, centrelines): the pin top left, the start ring bottom right,
 * so the way's two bends sit top right and bottom left, off the `off` diagonal, and the slash crosses only the
 * middle upright. Ring and pin a little smaller than route's and pushed into their corners, to leave the slash
 * room between them. `x` are the uprights from the ring's side, `over` / `under` the bend top and bottom.
 */
const WAY = {
  start: [19, 19] as Vec,
  startR: 2,
  pin: { c: [5, 5] as Vec, f: 0.4 } as PinPlace,
  x: [19, 12, 5],
  over: 3.25,
  under: 20.75,
} as const;

/** The pin's tip y for `WAY.pin` (map-pin's tip drop, scaled). */
const tipY = (): number => WAY.pin.c[1] + (21.25 - 9.75) * WAY.pin.f;

/** The way: up from the ring, over a bend, down the middle, under a bend, up into the pin's tip; and the same without the middle. */
function wayD({ p }: Ctx): { arms: string; full: string } {
  const { start, startR, x, over, under } = WAY;
  const [a, b, c] = x;
  const r1 = (a - b) / 2;
  const r2 = (b - c) / 2;
  const P = (px: number, py: number): string => p(px, py).map((v) => +v.toFixed(4)).join(' ');
  const S = (r: number): string => `${+p(r, 0)[0].toFixed(4) - +p(0, 0)[0].toFixed(4)}`;
  const top = P(b, over + r1);
  const bot = P(b, under - r2);
  const ring = `M${P(a, start[1] - startR)}V${p(0, over + r1)[1]}A${S(r1)} ${S(r1)} 0 0 0 ${top}`;
  const pin = `A${S(r2)} ${S(r2)} 0 0 1 ${P(c, under - r2)}V${p(0, tipY())[1]}`;
  return { arms: `${ring}M${bot}${pin}`, full: `${ring}L${bot}${pin}` };
}

/**
 * Route-off: route's ring, winding way and pin (mirrored, see `WAY`) with the `off` slash on the family's diagonal.
 * The pin and ring sit on that diagonal, so the slash passes under them and the way's arms (cut back the badge gap
 * clear, as bookmark-off's tail) and shows only between them, where it crosses the middle upright; there the way
 * is cut back around it (camera's `clearOf`), pieces shorter than two strokes dropped. Both bends, the ring and the
 * pin stay whole. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'route-off',
  tier: 'standard',
  tags: ['no route', 'directions off', 'path', 'navigation', 'disabled', 'slash'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const ends = [circle(p(...WAY.start), s(WAY.startR)), path(transformPath(pinD(WAY.pin), { scale: s(1) }))];
    const d = wayD(ctx);
    const under = [...ends, path(d.arms)].flatMap((el) => elementGeometry(el, grid));
    const near = (q: Vec): boolean => under.some((o) => G.nearestOnSubpath(o, q).distance < grid.badge.gap + stroke);
    const [full] = elementGeometry(line([a, a], [b, b]), grid);
    const keep = G.removeIntervals(full!, G.insideIntervals(full!, near)).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
    const slash = path(G.subpathsToD(keep));
    const way = clearOf(ctx, [path(d.full)], [slash]).flatMap((el): Element[] => {
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps))] : [];
    });
    return { ends: part(ends), way: part(way), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
