import { defineIcon, dot, elementGeometry, geometry as G, line, part, path, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** Clearance between the stem and the slash where the slash passes under it: repeat-off's 0.5, 1 at 16px. */
const gap = (k: number): number => (k > 2 ? 1 : 0.5);

/**
 * The bare exclamation mark drawn as a glyph: a wedge stem (4.5 wide at the top, 1.5 at the foot,
 * soft corners) and a dot (radius 1.6) below, ink about 17.5 tall on centre.
 */
function bang({ p, s }: Ctx): Element[] {
  return [
    polygon([
      [...p(9.75, 3.75), s(2)],
      [...p(14.25, 3.75), s(2)],
      [...p(12.75, 14.5), s(1.2)],
      [...p(11.25, 14.5), s(1.2)],
    ] as [number, number, number][]),
    dot(p(12, 19.25), s(1.6)),
  ];
}

/**
 * Alert off: the bare exclamation mark (a wedge stem and a dot) crossed by the `off` slash. The slash meets the stem near its middle, so a badge knockout would cut the
 * stem in two; the slash passes under the stem instead and is cut back around it, as on repeat-off.
 * A glyph: no solid.
 */
export default defineIcon({
  id: 'exclamation-off',
  tier: 'lean',
  glyph: true,
  tags: ['exclamation', 'warning', 'off', 'disabled', 'muted', 'no alerts'],
  category: 'status',
  parts: (ctx) => {
    const { grid, stroke, s } = ctx;
    const GAP = gap(stroke / s(1));
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const mark = bang(ctx);
    const markSps = mark.flatMap((el) => elementGeometry(el as Element, grid));
    const near = (q: Vec): boolean => markSps.some((sp) => G.nearestOnSubpath(sp, q).distance < GAP + stroke);
    const slash = elementGeometry(line([a, a], [b, b]), grid).flatMap((sp) => {
      const iv = G.insideIntervals(sp, near);
      return iv.length ? G.removeIntervals(sp, iv) : [sp];
    });
    return { mark: part(mark), slash: part([path(G.subpathsToD(slash))]) };
  },
});
